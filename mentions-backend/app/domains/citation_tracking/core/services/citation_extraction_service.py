import re
import asyncio
import uuid
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime
import logging
from urllib.parse import urlparse
from dataclasses import asdict

from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.domains.citation_tracking.core.entities.citation import Citation, CitationType, CitationQuality
from app.shared_kernel.common.database.mongodb_store import MongoDBManager

logger = logging.getLogger(__name__)

class CitationExtractionService:
    def __init__(self, ai_client_service: AIClientService):
        self.ai_client_service = ai_client_service
        self.db_manager = MongoDBManager()
        self.citation_repo = self.db_manager.get_repository("citations", dict)
        
        self.domain_authority_map = {
            "wikipedia.org": 95.0,
            "reuters.com": 92.0,
            "bbc.com": 91.0,
            "cnn.com": 89.0,
            "nytimes.com": 88.0,
            "wsj.com": 87.0,
            "forbes.com": 85.0,
            "bloomberg.com": 84.0,
            "techcrunch.com": 82.0,
            "theverge.com": 80.0,
            "tesla.com": 78.0,
            "bmw.com": 75.0,
            "mercedes-benz.com": 75.0,
            "audi.com": 74.0
        }
    
    async def extract_citations_from_response(
        self, 
        response_text: str, 
        prompt_execution_id: str,
        brand_id: str,
        workspace_id: str
    ) -> List[Citation]:
        """Extract and analyze citations from AI response"""
        citations = []
        
        url_citations = await self._extract_url_citations(response_text)
        citations.extend(url_citations)
        
        source_citations = await self._extract_source_attributions(response_text)
        citations.extend(source_citations)
        
        academic_citations = await self._extract_academic_references(response_text)
        citations.extend(academic_citations)
        
        for i, citation in enumerate(citations):
            citation.prompt_execution_id = prompt_execution_id
            citation.brand_id = brand_id
            citation.workspace_id = workspace_id
            citation.position_in_response = i
            
            citation.context_before, citation.context_after = self._extract_context(
                response_text, citation.text
            )
            
            await self._analyze_citation_quality(citation, response_text)
            
            citation_dict = {
                "id": citation.id,
                "prompt_execution_id": citation.prompt_execution_id,
                "brand_id": citation.brand_id,
                "workspace_id": citation.workspace_id,
                "text": citation.text,
                "url": citation.url,
                "source_name": citation.source_name,
                "citation_type": citation.citation_type.value,
                "context_before": citation.context_before,
                "context_after": citation.context_after,
                "position_in_response": citation.position_in_response,
                "quality_score": citation.quality_score,
                "authority_score": citation.authority_score,
                "relevance_score": citation.relevance_score,
                "citation_quality": citation.citation_quality.value,
                "domain": citation.domain,
                "domain_authority": citation.domain_authority,
                "is_direct_mention": citation.is_direct_mention,
                "is_clickable": citation.is_clickable,
                "created_at": citation.created_at.isoformat(),
                "updated_at": citation.updated_at.isoformat(),
                "metadata": citation.metadata
            }
            await self.citation_repo.save(citation_dict)
        
        return citations
    
    async def _extract_url_citations(self, text: str) -> List[Citation]:
        """Extract URL citations from text"""
        citations = []
        
        url_patterns = [
            r'https?://[^\s<>"{}|\\^`\[\]]+[^\s<>"{}|\\^`\[\].,;:!?]',
            r'www\.[^\s<>"{}|\\^`\[\]]+[^\s<>"{}|\\^`\[\].,;:!?]',
            r'[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:/[^\s<>"{}|\\^`\[\]]*)?'
        ]
        
        for pattern in url_patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                url = match.group()
                
                if not url.startswith(('http://', 'https://')):
                    if url.startswith('www.'):
                        url = 'https://' + url
                    else:
                        url = 'https://' + url
                
                citation = Citation(
                    text=match.group(),
                    url=url,
                    citation_type=CitationType.URL,
                    is_clickable=True
                )
                
                try:
                    parsed_url = urlparse(url)
                    citation.domain = parsed_url.netloc.lower()
                    citation.source_name = citation.domain
                    citation.domain_authority = self.domain_authority_map.get(
                        citation.domain, 50.0
                    )
                except Exception as e:
                    logger.warning(f"Failed to parse URL {url}: {e}")
                
                citations.append(citation)
        
        return citations
    
    async def _extract_source_attributions(self, text: str) -> List[Citation]:
        """Extract source attribution citations"""
        citations = []
        
        source_patterns = [
            r'according to ([^,\n.]+)',
            r'source: ([^,\n.]+)',
            r'from ([^,\n.]+)',
            r'via ([^,\n.]+)',
            r'per ([^,\n.]+)',
            r'as reported by ([^,\n.]+)',
            r'citing ([^,\n.]+)',
            r'based on ([^,\n.]+)',
            r'data from ([^,\n.]+)',
            r'study by ([^,\n.]+)',
            r'research from ([^,\n.]+)',
            r'analysis by ([^,\n.]+)'
        ]
        
        for pattern in source_patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                source_text = match.group(1).strip()
                
                citation = Citation(
                    text=match.group(),
                    source_name=source_text,
                    citation_type=CitationType.SOURCE_ATTRIBUTION,
                    is_direct_mention=True
                )
                
                citation.citation_type = self._classify_source_type(source_text)
                
                citations.append(citation)
        
        return citations
    
    async def _extract_academic_references(self, text: str) -> List[Citation]:
        """Extract academic-style references"""
        citations = []
        
        academic_patterns = [
            r'\([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,?\s+\d{4}\)',  # (Author, 2024)
            r'\[[^\]]+\]',  # [Reference]
            r'doi:\s*[^\s]+',  # DOI references
            r'arXiv:\s*[^\s]+',  # arXiv references
        ]
        
        for pattern in academic_patterns:
            matches = re.finditer(pattern, text)
            for match in matches:
                citation = Citation(
                    text=match.group(),
                    citation_type=CitationType.ACADEMIC_REFERENCE,
                    source_name=match.group()
                )
                citations.append(citation)
        
        return citations
    
    def _classify_source_type(self, source_text: str) -> CitationType:
        """Classify the type of source based on text content"""
        source_lower = source_text.lower()
        
        news_keywords = ['news', 'times', 'post', 'journal', 'herald', 'tribune', 
                        'reuters', 'bloomberg', 'cnn', 'bbc', 'forbes']
        if any(keyword in source_lower for keyword in news_keywords):
            return CitationType.NEWS_OUTLET
        
        company_keywords = ['inc', 'corp', 'ltd', 'llc', 'company', 'tesla', 
                           'bmw', 'mercedes', 'audi', 'ford', 'gm']
        if any(keyword in source_lower for keyword in company_keywords):
            return CitationType.COMPANY_WEBSITE
        
        social_keywords = ['twitter', 'facebook', 'linkedin', 'instagram', 
                          'youtube', 'tiktok', 'reddit']
        if any(keyword in source_lower for keyword in social_keywords):
            return CitationType.SOCIAL_MEDIA
        
        return CitationType.SOURCE_ATTRIBUTION
    
    def _extract_context(self, text: str, citation_text: str) -> Tuple[str, str]:
        """Extract context before and after citation"""
        try:
            citation_pos = text.find(citation_text)
            if citation_pos == -1:
                return "", ""
            
            start = max(0, citation_pos - 100)
            end = min(len(text), citation_pos + len(citation_text) + 100)
            
            before = text[start:citation_pos].strip()
            after = text[citation_pos + len(citation_text):end].strip()
            
            return before, after
        except Exception as e:
            logger.warning(f"Failed to extract context: {e}")
            return "", ""
    
    async def _analyze_citation_quality(self, citation: Citation, full_response: str):
        """Analyze the quality of a citation using AI"""
        try:
            quality_prompt = f"""
            Analyze the quality of this citation in the context of the AI response.
            Rate each aspect from 0.0 to 1.0:
            
            Citation: "{citation.text}"
            Source: "{citation.source_name}"
            Context: "{citation.context_before} [{citation.text}] {citation.context_after}"
            
            Provide scores for:
            1. Authority (credibility of source)
            2. Relevance (how relevant to the topic)
            3. Overall Quality
            
            Format: authority:X.X relevance:X.X quality:X.X
            """
            
            response = self.ai_client_service.query_model_by_name(
                "chatgpt", quality_prompt
            )
            
            authority_match = re.search(r'authority:\s*(\d+\.?\d*)', response)
            relevance_match = re.search(r'relevance:\s*(\d+\.?\d*)', response)
            quality_match = re.search(r'quality:\s*(\d+\.?\d*)', response)
            
            if authority_match:
                citation.authority_score = min(1.0, float(authority_match.group(1)))
            if relevance_match:
                citation.relevance_score = min(1.0, float(relevance_match.group(1)))
            if quality_match:
                citation.quality_score = min(1.0, float(quality_match.group(1)))
            
            avg_score = (citation.authority_score + citation.relevance_score + citation.quality_score) / 3
            if avg_score >= 0.8:
                citation.citation_quality = CitationQuality.HIGH
            elif avg_score >= 0.6:
                citation.citation_quality = CitationQuality.MEDIUM
            else:
                citation.citation_quality = CitationQuality.LOW
                
        except Exception as e:
            logger.warning(f"Failed to analyze citation quality: {e}")
            citation.quality_score = 0.5
            citation.authority_score = 0.5
            citation.relevance_score = 0.5
            citation.citation_quality = CitationQuality.UNKNOWN
    
    async def get_citations_for_execution(self, prompt_execution_id: str) -> List[Citation]:
        """Get all citations for a specific prompt execution"""
        try:
            citations_data = await self.citation_repo.find_by_field(
                "prompt_execution_id", prompt_execution_id
            )
            
            if not citations_data:
                logger.info(f"No citations found for execution {prompt_execution_id}")
                return []
            
            citations = []
            for data in citations_data:
                citation = Citation(
                    id=data.get("id", ""),
                    prompt_execution_id=data.get("prompt_execution_id", ""),
                    brand_id=data.get("brand_id", ""),
                    workspace_id=data.get("workspace_id", ""),
                    text=data.get("text", ""),
                    url=data.get("url"),
                    source_name=data.get("source_name", ""),
                    citation_type=CitationType(data.get("citation_type", "source_attribution")),
                    context_before=data.get("context_before", ""),
                    context_after=data.get("context_after", ""),
                    position_in_response=data.get("position_in_response", 0),
                    quality_score=data.get("quality_score", 0.0),
                    authority_score=data.get("authority_score", 0.0),
                    relevance_score=data.get("relevance_score", 0.0),
                    citation_quality=CitationQuality(data.get("citation_quality", "unknown")),
                    domain=data.get("domain"),
                    domain_authority=data.get("domain_authority"),
                    is_direct_mention=data.get("is_direct_mention", False),
                    is_clickable=data.get("is_clickable", False),
                    metadata=data.get("metadata", {})
                )
                citations.append(citation)
            
            return citations
            
        except Exception as e:
            logger.error(f"Failed to get citations for execution {prompt_execution_id}: {e}")
            return []
