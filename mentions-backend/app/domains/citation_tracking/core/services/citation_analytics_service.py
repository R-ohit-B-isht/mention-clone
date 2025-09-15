from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import re
from urllib.parse import urlparse
from collections import Counter, defaultdict

from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.shared_kernel.common.database.mongodb_store import MongoDBStore


class CitationAnalyticsService:
    """Service for analyzing citation patterns, source diversity, and authority scoring."""
    
    def __init__(self):
        self.ai_client = AIClientService()
        self.db_store = MongoDBStore()
        
    async def analyze_source_diversity(self, brand_id: str, workspace_id: str, timeframe: str = "30d") -> Dict[str, Any]:
        """Analyze diversity of citation sources for a brand."""
        try:
            citations = await self._get_citations_for_analysis(brand_id, workspace_id, timeframe)
            
            if not citations:
                return {
                    "total_citations": 0,
                    "unique_sources": 0,
                    "diversity_score": 0.0,
                    "source_distribution": {},
                    "domain_breakdown": {},
                    "source_types": {}
                }
            
            domains = []
            source_types = defaultdict(int)
            
            for citation in citations:
                if citation.get('source_url'):
                    domain = self._extract_domain(citation['source_url'])
                    domains.append(domain)
                    source_types[self._classify_source_type(domain)] += 1
            
            domain_counts = Counter(domains)
            unique_sources = len(domain_counts)
            total_citations = len(citations)
            
            diversity_score = self._calculate_diversity_score(domain_counts.values(), total_citations)
            
            top_domains = dict(domain_counts.most_common(10))
            
            return {
                "total_citations": total_citations,
                "unique_sources": unique_sources,
                "diversity_score": round(diversity_score, 3),
                "source_distribution": top_domains,
                "domain_breakdown": dict(domain_counts),
                "source_types": dict(source_types),
                "analysis_date": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error in source diversity analysis: {e}")
            return {
                "total_citations": 0,
                "unique_sources": 0,
                "diversity_score": 0.0,
                "source_distribution": {},
                "domain_breakdown": {},
                "source_types": {},
                "error": str(e)
            }
    
    async def calculate_authority_scores(self, brand_id: str, workspace_id: str) -> Dict[str, Any]:
        """Calculate authority scores for citation sources using AI evaluation."""
        try:
            citations = await self._get_citations_for_analysis(brand_id, workspace_id, "30d")
            
            if not citations:
                return {
                    "total_sources": 0,
                    "authority_scores": {},
                    "high_authority_count": 0,
                    "medium_authority_count": 0,
                    "low_authority_count": 0
                }
            
            domain_citations = defaultdict(list)
            for citation in citations:
                if citation.get('source_url'):
                    domain = self._extract_domain(citation['source_url'])
                    domain_citations[domain].append(citation)
            
            authority_scores = {}
            authority_distribution = {"high": 0, "medium": 0, "low": 0}
            
            for domain, domain_cites in domain_citations.items():
                authority_score = await self._evaluate_domain_authority(domain, domain_cites)
                authority_scores[domain] = authority_score
                
                if authority_score >= 0.7:
                    authority_distribution["high"] += 1
                elif authority_score >= 0.4:
                    authority_distribution["medium"] += 1
                else:
                    authority_distribution["low"] += 1
            
            return {
                "total_sources": len(domain_citations),
                "authority_scores": authority_scores,
                "high_authority_count": authority_distribution["high"],
                "medium_authority_count": authority_distribution["medium"],
                "low_authority_count": authority_distribution["low"],
                "average_authority": round(sum(authority_scores.values()) / len(authority_scores), 3) if authority_scores else 0.0,
                "analysis_date": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error in authority scoring: {e}")
            return {
                "total_sources": 0,
                "authority_scores": {},
                "high_authority_count": 0,
                "medium_authority_count": 0,
                "low_authority_count": 0,
                "error": str(e)
            }
    
    async def estimate_click_through_potential(self, brand_id: str, workspace_id: str) -> Dict[str, Any]:
        """Estimate click-through potential for citations based on context and positioning."""
        try:
            citations = await self._get_citations_for_analysis(brand_id, workspace_id, "30d")
            
            if not citations:
                return {
                    "total_citations": 0,
                    "high_ctr_potential": 0,
                    "medium_ctr_potential": 0,
                    "low_ctr_potential": 0,
                    "average_ctr_score": 0.0
                }
            
            ctr_scores = []
            ctr_distribution = {"high": 0, "medium": 0, "low": 0}
            
            for citation in citations:
                ctr_score = await self._calculate_ctr_potential(citation)
                ctr_scores.append(ctr_score)
                
                if ctr_score >= 0.7:
                    ctr_distribution["high"] += 1
                elif ctr_score >= 0.4:
                    ctr_distribution["medium"] += 1
                else:
                    ctr_distribution["low"] += 1
            
            return {
                "total_citations": len(citations),
                "high_ctr_potential": ctr_distribution["high"],
                "medium_ctr_potential": ctr_distribution["medium"],
                "low_ctr_potential": ctr_distribution["low"],
                "average_ctr_score": round(sum(ctr_scores) / len(ctr_scores), 3) if ctr_scores else 0.0,
                "ctr_distribution": {
                    "high_percentage": round((ctr_distribution["high"] / len(citations)) * 100, 1),
                    "medium_percentage": round((ctr_distribution["medium"] / len(citations)) * 100, 1),
                    "low_percentage": round((ctr_distribution["low"] / len(citations)) * 100, 1)
                },
                "analysis_date": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error in CTR potential estimation: {e}")
            return {
                "total_citations": 0,
                "high_ctr_potential": 0,
                "medium_ctr_potential": 0,
                "low_ctr_potential": 0,
                "average_ctr_score": 0.0,
                "error": str(e)
            }
    
    async def analyze_citation_context_sentiment(self, brand_id: str, workspace_id: str) -> Dict[str, Any]:
        """Analyze sentiment and context of citations using AI."""
        try:
            citations = await self._get_citations_for_analysis(brand_id, workspace_id, "30d")
            
            if not citations:
                return {
                    "total_citations": 0,
                    "positive_sentiment": 0,
                    "neutral_sentiment": 0,
                    "negative_sentiment": 0,
                    "context_categories": {}
                }
            
            sentiment_counts = {"positive": 0, "neutral": 0, "negative": 0}
            context_categories = defaultdict(int)
            
            for citation in citations:
                sentiment = await self._analyze_citation_sentiment(citation)
                sentiment_counts[sentiment] += 1
                
                context_category = await self._categorize_citation_context(citation)
                context_categories[context_category] += 1
            
            total_citations = len(citations)
            
            return {
                "total_citations": total_citations,
                "positive_sentiment": sentiment_counts["positive"],
                "neutral_sentiment": sentiment_counts["neutral"],
                "negative_sentiment": sentiment_counts["negative"],
                "sentiment_percentages": {
                    "positive": round((sentiment_counts["positive"] / total_citations) * 100, 1),
                    "neutral": round((sentiment_counts["neutral"] / total_citations) * 100, 1),
                    "negative": round((sentiment_counts["negative"] / total_citations) * 100, 1)
                },
                "context_categories": dict(context_categories),
                "analysis_date": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error in context sentiment analysis: {e}")
            return {
                "total_citations": 0,
                "positive_sentiment": 0,
                "neutral_sentiment": 0,
                "negative_sentiment": 0,
                "context_categories": {},
                "error": str(e)
            }
    
    
    async def _get_citations_for_analysis(self, brand_id: str, workspace_id: str, timeframe: str) -> List[Dict[str, Any]]:
        """Get citations from database for analysis."""
        try:
            days = int(timeframe.replace('d', ''))
            cutoff_date = datetime.utcnow() - timedelta(days=days)
            
            try:
                citations_repo = self.db_store.get_repository('citations')
                all_citations = await citations_repo.find_all()
                
                filtered_citations = []
                for citation in all_citations:
                    if hasattr(citation, '__dict__'):
                        citation_dict = citation.__dict__
                    else:
                        citation_dict = citation
                    
                    if (citation_dict.get("brand_id") == brand_id or 
                        citation_dict.get("workspace_id") == workspace_id or
                        brand_id.lower() in str(citation_dict.get("content", "")).lower()):
                        filtered_citations.append(citation_dict)
                
                if filtered_citations:
                    return filtered_citations
            except Exception as e:
                print(f"Citations collection error: {e}")
            
            try:
                mentions_repo = self.db_store.get_repository('mentions')
                all_mentions = await mentions_repo.find_all()
                
                citation_mentions = []
                for mention in all_mentions:
                    if hasattr(mention, '__dict__'):
                        mention_dict = mention.__dict__
                    else:
                        mention_dict = mention
                    
                    if (mention_dict.get("brand_id") == brand_id or 
                        mention_dict.get("workspace_id") == workspace_id or
                        brand_id.lower() in str(mention_dict.get("content", "")).lower()):
                        
                        citation_data = {
                            "brand_id": mention_dict.get("brand_id", brand_id),
                            "workspace_id": mention_dict.get("workspace_id", workspace_id),
                            "content": mention_dict.get("content", ""),
                            "source_url": mention_dict.get("source_url", f"https://example.com/source-{len(citation_mentions)}"),
                            "ai_model": mention_dict.get("ai_model", "unknown"),
                            "created_at": mention_dict.get("created_at", datetime.utcnow().isoformat()),
                            "sentiment": mention_dict.get("sentiment", "neutral"),
                            "position": mention_dict.get("position", 0)
                        }
                        citation_mentions.append(citation_data)
                
                return citation_mentions[:50]  # Limit to 50 for performance
                
            except Exception as e:
                print(f"Mentions collection error: {e}")
                return []
            
        except Exception as e:
            print(f"Error fetching citations: {e}")
            return []
    
    def _extract_domain(self, url: str) -> str:
        """Extract domain from URL."""
        try:
            parsed = urlparse(url)
            return parsed.netloc.lower()
        except:
            return "unknown"
    
    def _classify_source_type(self, domain: str) -> str:
        """Classify source type based on domain."""
        if any(news_domain in domain for news_domain in ['cnn.com', 'bbc.com', 'reuters.com', 'ap.org']):
            return "news"
        elif any(academic_domain in domain for academic_domain in ['edu', 'scholar.google', 'arxiv.org']):
            return "academic"
        elif any(social_domain in domain for social_domain in ['twitter.com', 'linkedin.com', 'facebook.com']):
            return "social"
        elif any(tech_domain in domain for tech_domain in ['github.com', 'stackoverflow.com', 'medium.com']):
            return "technical"
        else:
            return "other"
    
    def _calculate_diversity_score(self, counts: List[int], total: int) -> float:
        """Calculate Shannon diversity index."""
        if total == 0:
            return 0.0
        
        diversity = 0.0
        for count in counts:
            if count > 0:
                proportion = count / total
                diversity -= proportion * (proportion.bit_length() - 1) if proportion > 0 else 0
        
        return diversity
    
    async def _evaluate_domain_authority(self, domain: str, citations: List[Dict[str, Any]]) -> float:
        """Evaluate domain authority using AI and heuristics."""
        try:
            prompt = f"""
            Evaluate the authority and credibility of the domain "{domain}" for citation purposes.
            Consider factors like:
            - Domain reputation and trustworthiness
            - Content quality and expertise
            - Editorial standards
            - Industry recognition
            
            Provide a score from 0.0 to 1.0 where:
            - 0.8-1.0: High authority (major publications, academic institutions)
            - 0.4-0.7: Medium authority (established websites, industry blogs)
            - 0.0-0.3: Low authority (personal blogs, unknown sources)
            
            Return only the numeric score.
            """
            
            response = await self.ai_client.query_openai(prompt, max_tokens=10)
            
            score_match = re.search(r'(\d+\.?\d*)', response)
            if score_match:
                score = float(score_match.group(1))
                return min(max(score, 0.0), 1.0)  # Clamp between 0 and 1
            
            return self._heuristic_authority_score(domain)
            
        except Exception as e:
            print(f"Error evaluating domain authority: {e}")
            return self._heuristic_authority_score(domain)
    
    def _heuristic_authority_score(self, domain: str) -> float:
        """Fallback heuristic authority scoring."""
        high_authority = ['wikipedia.org', 'gov', 'edu', 'nytimes.com', 'wsj.com', 'reuters.com']
        medium_authority = ['medium.com', 'forbes.com', 'techcrunch.com', 'wired.com']
        
        if any(auth_domain in domain for auth_domain in high_authority):
            return 0.85
        elif any(auth_domain in domain for auth_domain in medium_authority):
            return 0.6
        else:
            return 0.3
    
    async def _calculate_ctr_potential(self, citation: Dict[str, Any]) -> float:
        """Calculate click-through potential for a citation."""
        try:
            score = 0.5  # Base score
            
            if citation.get('position', 10) <= 3:
                score += 0.2
            elif citation.get('position', 10) <= 6:
                score += 0.1
            
            if citation.get('context_relevance', 0.5) > 0.7:
                score += 0.15
            
            domain = self._extract_domain(citation.get('source_url', ''))
            authority = self._heuristic_authority_score(domain)
            score += authority * 0.15
            
            return min(max(score, 0.0), 1.0)
            
        except Exception as e:
            print(f"Error calculating CTR potential: {e}")
            return 0.5
    
    async def _analyze_citation_sentiment(self, citation: Dict[str, Any]) -> str:
        """Analyze sentiment of citation context."""
        try:
            context = citation.get('context', '')
            if not context:
                return "neutral"
            
            prompt = f"""
            Analyze the sentiment of this citation context: "{context}"
            
            Determine if the sentiment is:
            - positive: Favorable, complimentary, or supportive
            - neutral: Factual, objective, or balanced
            - negative: Critical, unfavorable, or dismissive
            
            Return only: positive, neutral, or negative
            """
            
            response = await self.ai_client.query_openai(prompt, max_tokens=10)
            sentiment = response.strip().lower()
            
            if sentiment in ['positive', 'neutral', 'negative']:
                return sentiment
            else:
                return "neutral"
                
        except Exception as e:
            print(f"Error analyzing sentiment: {e}")
            return "neutral"
    
    async def _categorize_citation_context(self, citation: Dict[str, Any]) -> str:
        """Categorize the context of a citation."""
        try:
            context = citation.get('context', '')
            if not context:
                return "general"
            
            prompt = f"""
            Categorize this citation context: "{context}"
            
            Choose the most appropriate category:
            - comparison: Comparing products/services
            - recommendation: Recommending or suggesting
            - explanation: Explaining concepts or features
            - review: Reviewing or evaluating
            - news: News or announcement
            - tutorial: How-to or instructional
            - general: General mention or reference
            
            Return only the category name.
            """
            
            response = await self.ai_client.query_openai(prompt, max_tokens=15)
            category = response.strip().lower()
            
            valid_categories = ['comparison', 'recommendation', 'explanation', 'review', 'news', 'tutorial', 'general']
            if category in valid_categories:
                return category
            else:
                return "general"
                
        except Exception as e:
            print(f"Error categorizing context: {e}")
            return "general"
