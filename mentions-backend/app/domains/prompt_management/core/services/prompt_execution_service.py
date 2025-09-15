import re
import asyncio
import uuid
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime
import logging
from dataclasses import asdict

from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.domains.prompt_management.core.entities.prompt import Prompt, PromptExecution, PromptCategory
from app.domains.citation_tracking.core.services.citation_extraction_service import CitationExtractionService
from app.shared_kernel.common.database.mongodb_store import MongoDBManager

logger = logging.getLogger(__name__)

class PromptExecutionService:
    def __init__(self, ai_client_service: AIClientService):
        self.ai_client_service = ai_client_service
        self.db_manager = MongoDBManager()
        self.execution_repo = self.db_manager.get_repository("prompt_executions", dict)
        self.citation_service = CitationExtractionService(ai_client_service)
        
    async def validate_prompt(self, prompt: Prompt) -> Tuple[bool, List[str]]:
        """Validate prompt content and structure"""
        errors = []
        
        if not prompt.content or len(prompt.content.strip()) < 10:
            errors.append("Prompt content must be at least 10 characters long")
            
        if not prompt.title or len(prompt.title.strip()) < 3:
            errors.append("Prompt title must be at least 3 characters long")
            
        dangerous_patterns = [
            r'<script.*?>.*?</script>',
            r'javascript:',
            r'data:text/html',
            r'eval\s*\(',
            r'document\.',
            r'window\.'
        ]
        
        for pattern in dangerous_patterns:
            if re.search(pattern, prompt.content, re.IGNORECASE):
                errors.append("Prompt content contains potentially dangerous patterns")
                break
                
        for mention in prompt.expected_mentions:
            if not mention or len(mention.strip()) < 2:
                errors.append(f"Invalid expected mention: '{mention}'")
                
        return len(errors) == 0, errors
    
    async def categorize_prompt_with_ai(self, prompt_content: str) -> PromptCategory:
        """Use AI to automatically categorize prompts"""
        try:
            categorization_prompt = f"""
            Analyze this prompt and categorize it into one of these categories:
            - brand_awareness: Questions about brand recognition, visibility, reputation
            - competitor_analysis: Questions comparing brands or analyzing competitors
            - product_comparison: Questions comparing specific products or services
            - industry_insights: Questions about industry trends, market analysis
            - customer_sentiment: Questions about customer opinions, reviews, satisfaction
            - market_research: Questions about market size, opportunities, research
            
            Prompt to categorize: "{prompt_content}"
            
            Respond with only the category name (e.g., "brand_awareness").
            """
            
            response = self.ai_client_service.query_model_by_name(
                "chatgpt", categorization_prompt
            )
            
            category_text = response.strip().lower()
            
            category_mapping = {
                "brand_awareness": PromptCategory.BRAND_AWARENESS,
                "competitor_analysis": PromptCategory.COMPETITOR_ANALYSIS,
                "product_comparison": PromptCategory.PRODUCT_COMPARISON,
                "industry_insights": PromptCategory.INDUSTRY_INSIGHTS,
                "customer_sentiment": PromptCategory.CUSTOMER_SENTIMENT,
                "market_research": PromptCategory.MARKET_RESEARCH
            }
            
            return category_mapping.get(category_text, PromptCategory.BRAND_AWARENESS)
            
        except Exception as e:
            logger.warning(f"Failed to categorize prompt with AI: {e}")
            return PromptCategory.BRAND_AWARENESS
    
    async def calculate_effectiveness_score(self, prompt: Prompt, executions: List[PromptExecution]) -> float:
        """Calculate prompt effectiveness based on execution results"""
        if not executions:
            return 0.0
            
        total_score = 0.0
        valid_executions = 0
        
        for execution in executions:
            if execution.status == "completed" and execution.quality_score is not None:
                score = execution.quality_score * 0.4
                
                mentions_found = len(execution.mentions_found)
                expected_mentions = len(prompt.expected_mentions)
                if expected_mentions > 0:
                    mention_ratio = min(mentions_found / expected_mentions, 1.0)
                    score += mention_ratio * 0.3
                
                citations_found = len(execution.citations_found)
                if citations_found > 0:
                    citation_bonus = min(citations_found / 5.0, 0.2)
                    score += citation_bonus
                
                if execution.sentiment_score is not None:
                    sentiment_bonus = max(0, execution.sentiment_score) * 0.1
                    score += sentiment_bonus
                
                total_score += min(score, 1.0)
                valid_executions += 1
        
        return total_score / valid_executions if valid_executions > 0 else 0.0
    
    async def execute_prompt_on_model(self, prompt: Prompt, model_name: str, brand_name: str) -> PromptExecution:
        """Execute a single prompt on a specific AI model"""
        execution = PromptExecution(
            prompt_id=prompt.id,
            brand_id=prompt.brand_id,
            workspace_id=prompt.workspace_id,
            ai_model=model_name,
            status="running"
        )
        
        try:
            formatted_prompt = prompt.content.replace("{brand}", brand_name)
            formatted_prompt = formatted_prompt.replace("{brand_name}", brand_name)
            
            start_time = datetime.utcnow()
            
            response = self.ai_client_service.query_model_by_name(
                model_name, formatted_prompt
            )
            
            end_time = datetime.utcnow()
            execution_time = int((end_time - start_time).total_seconds() * 1000)
            
            mentions_found = await self._extract_mentions(response, brand_name, prompt.expected_mentions)
            
            citations = await self.citation_service.extract_citations_from_response(
                response, execution.prompt_id, execution.brand_id, execution.workspace_id
            )
            citations_found = [citation.text for citation in citations]
            
            sentiment_score = await self._analyze_sentiment(response)
            quality_score = await self._assess_quality(response, prompt)
            
            execution.completed_at = end_time
            execution.execution_time_ms = execution_time
            execution.response_text = response
            execution.mentions_found = mentions_found
            execution.citations_found = citations_found
            execution.sentiment_score = sentiment_score
            execution.quality_score = quality_score
            execution.status = "completed"
            
            execution_dict = {
                "id": str(uuid.uuid4()),
                "prompt_id": execution.prompt_id,
                "brand_id": execution.brand_id,
                "workspace_id": execution.workspace_id,
                "ai_model": execution.ai_model,
                "status": execution.status,
                "started_at": execution.started_at.isoformat() if execution.started_at else None,
                "completed_at": execution.completed_at.isoformat() if execution.completed_at else None,
                "execution_time_ms": execution.execution_time_ms,
                "response_text": execution.response_text,
                "mentions_found": execution.mentions_found,
                "citations_found": execution.citations_found,
                "sentiment_score": execution.sentiment_score,
                "quality_score": execution.quality_score,
                "error_message": execution.error_message,
                "metadata": execution.metadata
            }
            await self.execution_repo.save(execution_dict)
            
        except Exception as e:
            execution.status = "failed"
            execution.error_message = str(e)
            execution.completed_at = datetime.utcnow()
            logger.error(f"Prompt execution failed: {e}")
            
            execution_dict = {
                "id": str(uuid.uuid4()),
                "prompt_id": execution.prompt_id,
                "brand_id": execution.brand_id,
                "workspace_id": execution.workspace_id,
                "ai_model": execution.ai_model,
                "status": execution.status,
                "started_at": execution.started_at.isoformat() if execution.started_at else None,
                "completed_at": execution.completed_at.isoformat() if execution.completed_at else None,
                "execution_time_ms": execution.execution_time_ms,
                "response_text": execution.response_text,
                "mentions_found": execution.mentions_found,
                "citations_found": execution.citations_found,
                "sentiment_score": execution.sentiment_score,
                "quality_score": execution.quality_score,
                "error_message": execution.error_message,
                "metadata": execution.metadata
            }
            await self.execution_repo.save(execution_dict)
        
        return execution
    
    async def _extract_mentions(self, response: str, brand_name: str, expected_mentions: List[str]) -> List[str]:
        """Extract brand mentions from AI response"""
        mentions = []
        
        if re.search(rf'\b{re.escape(brand_name)}\b', response, re.IGNORECASE):
            mentions.append(brand_name)
        
        for mention in expected_mentions:
            if re.search(rf'\b{re.escape(mention)}\b', response, re.IGNORECASE):
                mentions.append(mention)
        
        return list(set(mentions))
    
    async def _extract_citations(self, response: str) -> List[str]:
        """Extract citations and source links from AI response"""
        citations = []
        
        url_pattern = r'https?://[^\s<>"{}|\\^`\[\]]+[^\s<>"{}|\\^`\[\].,;:!?]'
        urls = re.findall(url_pattern, response)
        citations.extend(urls)
        
        source_patterns = [
            r'according to ([^,\n]+)',
            r'source: ([^,\n]+)',
            r'from ([^,\n]+)',
            r'via ([^,\n]+)',
            r'per ([^,\n]+)'
        ]
        
        for pattern in source_patterns:
            matches = re.findall(pattern, response, re.IGNORECASE)
            citations.extend(matches)
        
        return list(set(citations))
    
    async def _analyze_sentiment(self, response: str) -> float:
        """Analyze sentiment of the response"""
        try:
            sentiment_prompt = f"""
            Analyze the sentiment of this text and return a score between -1.0 (very negative) and 1.0 (very positive).
            Return only the numeric score.
            
            Text: "{response}"
            """
            
            sentiment_response = self.ai_client_service.query_model_by_name(
                "chatgpt", sentiment_prompt
            )
            
            score_match = re.search(r'-?\d+\.?\d*', sentiment_response)
            if score_match:
                score = float(score_match.group())
                return max(-1.0, min(1.0, score))
            
        except Exception as e:
            logger.warning(f"Sentiment analysis failed: {e}")
        
        return 0.0
    
    async def _assess_quality(self, response: str, prompt: Prompt) -> float:
        """Assess the quality of the AI response"""
        try:
            quality_prompt = f"""
            Assess the quality of this AI response to the given prompt on a scale of 0.0 to 1.0.
            Consider: relevance, completeness, accuracy, helpfulness.
            Return only the numeric score.
            
            Prompt: "{prompt.content}"
            Response: "{response}"
            """
            
            quality_response = self.ai_client_service.query_model_by_name(
                "chatgpt", quality_prompt
            )
            
            score_match = re.search(r'\d+\.?\d*', quality_response)
            if score_match:
                score = float(score_match.group())
                return max(0.0, min(1.0, score))
            
        except Exception as e:
            logger.warning(f"Quality assessment failed: {e}")
        
        return 0.5
    
    async def execute_prompt_batch(self, prompt: Prompt, models: List[str], brand_name: str) -> List[PromptExecution]:
        """Execute prompt across multiple AI models concurrently"""
        tasks = []
        
        for model in models:
            task = self.execute_prompt_on_model(prompt, model, brand_name)
            tasks.append(task)
        
        executions = await asyncio.gather(*tasks, return_exceptions=True)
        
        valid_executions = []
        for execution in executions:
            if isinstance(execution, PromptExecution):
                valid_executions.append(execution)
            else:
                logger.error(f"Batch execution error: {execution}")
        
        return valid_executions
    
    async def list_executions(self, workspace_id: str, brand_id: Optional[str] = None, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        """List prompt executions with filtering options"""
        try:
            all_executions = await self.execution_repo.find_all()
            logger.info(f"Found {len(all_executions)} total executions in database")
            
            # Filter by workspace_id if provided
            if workspace_id:
                filtered_executions = [e for e in all_executions if e.get("workspace_id") == workspace_id]
                logger.info(f"After workspace filter: {len(filtered_executions)} executions")
            else:
                filtered_executions = all_executions
            
            # Filter by brand_id if provided
            if brand_id:
                filtered_executions = [e for e in filtered_executions if e.get("brand_id") == brand_id]
                logger.info(f"After brand filter: {len(filtered_executions)} executions")
            
            def get_sort_key(execution):
                started_at = execution.get("started_at", "")
                if isinstance(started_at, str):
                    return started_at
                elif hasattr(started_at, 'isoformat'):
                    return started_at.isoformat()
                else:
                    return str(started_at)
            
            sorted_executions = sorted(filtered_executions, key=get_sort_key, reverse=True)
            
            executions = sorted_executions[offset:offset + limit]
            logger.info(f"Returning {len(executions)} executions after pagination")
            
            return executions
            
        except Exception as e:
            logger.error(f"Error listing executions: {e}")
            import traceback
            traceback.print_exc()
            return []
