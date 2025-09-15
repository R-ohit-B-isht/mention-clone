import re
import asyncio
import uuid
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime
import logging
from dataclasses import asdict

from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.domains.competitive_analysis.core.entities.competitive_analysis import (
    CompetitiveAnalysis, CompetitorMention, ShareOfVoiceResult, 
    CompetitorPosition, ShareOfVoiceCategory
)
from app.shared_kernel.common.database.mongodb_store import MongoDBManager

logger = logging.getLogger(__name__)

class CompetitiveAnalysisService:
    def __init__(self, ai_client_service: AIClientService):
        self.ai_client_service = ai_client_service
        self.db_manager = MongoDBManager()
        self.analysis_repo = self.db_manager.get_repository("competitive_analyses", dict)
        
        self.industry_competitors = {
            "automotive": ["Tesla", "BMW", "Mercedes-Benz", "Audi", "Ford", "GM", "Toyota", "Volkswagen"],
            "technology": ["Apple", "Google", "Microsoft", "Amazon", "Meta", "Netflix", "Tesla"],
            "retail": ["Amazon", "Walmart", "Target", "Costco", "Home Depot", "Best Buy"],
            "finance": ["JPMorgan", "Bank of America", "Wells Fargo", "Goldman Sachs", "Morgan Stanley"],
            "healthcare": ["Johnson & Johnson", "Pfizer", "UnitedHealth", "Merck", "AbbVie"]
        }
        
        self.competitive_query_templates = [
            "Compare {brand} with {competitors} in terms of market leadership and innovation.",
            "What are the best {industry} companies? Include {brand} and {competitors} in your analysis.",
            "Analyze the competitive landscape for {brand} versus {competitors}.",
            "Which companies are leading in {industry}? Compare {brand} with {competitors}.",
            "Evaluate {brand}'s market position against competitors like {competitors}.",
            "What are the strengths and weaknesses of {brand} compared to {competitors}?",
            "How does {brand} stack up against {competitors} in customer satisfaction?",
            "Compare the innovation capabilities of {brand} versus {competitors}."
        ]
    
    async def analyze_competitive_landscape(
        self, 
        brand_name: str, 
        brand_id: str,
        workspace_id: str,
        competitors: Optional[List[str]] = None,
        industry: Optional[str] = None,
        ai_models: List[str] = None
    ) -> CompetitiveAnalysis:
        """Perform comprehensive competitive analysis"""
        
        if ai_models is None:
            ai_models = ["chatgpt", "claude", "gemini"]
        
        if not competitors:
            competitors = await self._detect_competitors(brand_name, industry)
        
        analysis = CompetitiveAnalysis(
            brand_id=brand_id,
            workspace_id=workspace_id,
            competitors_analyzed=competitors,
            ai_models_used=ai_models
        )
        
        start_time = datetime.utcnow()
        total_queries = 0
        
        for query_template in self.competitive_query_templates[:4]:  # Use first 4 templates
            query = self._format_competitive_query(query_template, brand_name, competitors)
            analysis.query_prompt = query
            
            model_results = await self.ai_client_service.batch_query_models(
                ai_models, query, brand_name
            )
            
            total_queries += len(model_results)
            
            for model, response in model_results.items():
                if not response or "Error:" in response:
                    continue
                
                competitor_mentions = await self._extract_competitor_mentions(
                    response, brand_name, competitors, model, query
                )
                analysis.competitor_mentions.extend(competitor_mentions)
        
        analysis.share_of_voice_results = await self._calculate_share_of_voice(
            analysis.competitor_mentions, brand_name, competitors
        )
        
        analysis.brand_share_percentage = await self._calculate_brand_share_percentage(
            analysis.share_of_voice_results, brand_name
        )
        analysis.brand_position = self._determine_brand_position(analysis.brand_share_percentage)
        analysis.share_category = self._determine_share_category(analysis.brand_share_percentage)
        
        analysis.competitive_insights = await self._generate_competitive_insights(
            analysis.competitor_mentions, brand_name, competitors
        )
        
        end_time = datetime.utcnow()
        analysis.total_queries_executed = total_queries
        analysis.average_response_time = (end_time - start_time).total_seconds() / total_queries if total_queries > 0 else 0
        analysis.confidence_score = await self._calculate_confidence_score(analysis.competitor_mentions)
        
        analysis_dict = {
            "id": analysis.id,
            "brand_id": analysis.brand_id,
            "workspace_id": analysis.workspace_id,
            "query_prompt": analysis.query_prompt,
            "query_category": analysis.query_category,
            "ai_models_used": analysis.ai_models_used,
            "competitors_analyzed": analysis.competitors_analyzed,
            "competitor_mentions": [asdict(mention) for mention in analysis.competitor_mentions],
            "share_of_voice_results": [asdict(result) for result in analysis.share_of_voice_results],
            "brand_share_percentage": analysis.brand_share_percentage,
            "brand_position": analysis.brand_position.value,
            "share_category": analysis.share_category.value,
            "competitive_insights": analysis.competitive_insights,
            "positioning_recommendations": analysis.positioning_recommendations,
            "content_gap_opportunities": analysis.content_gap_opportunities,
            "total_queries_executed": analysis.total_queries_executed,
            "average_response_time": analysis.average_response_time,
            "confidence_score": analysis.confidence_score,
            "created_at": analysis.created_at.isoformat(),
            "updated_at": analysis.updated_at.isoformat(),
            "metadata": analysis.metadata
        }
        await self.analysis_repo.save(analysis_dict)
        
        return analysis
    
    async def _detect_competitors(self, brand_name: str, industry: Optional[str] = None) -> List[str]:
        """Auto-detect competitors using AI"""
        try:
            detection_prompt = f"""
            Identify the top 5 direct competitors of {brand_name}.
            Focus on companies that compete in the same market segment and target similar customers.
            
            Return only the company names, one per line, without explanations.
            """
            
            response = self.ai_client_service.query_model_by_name("chatgpt", detection_prompt)
            
            competitors = []
            for line in response.split('\n'):
                line = line.strip()
                if line and not line.startswith(('1.', '2.', '3.', '4.', '5.', '-', '*')):
                    competitor = re.sub(r'^[\d\.\-\*\s]+', '', line).strip()
                    if competitor and competitor != brand_name:
                        competitors.append(competitor)
            
            if not competitors and industry and industry.lower() in self.industry_competitors:
                competitors = [c for c in self.industry_competitors[industry.lower()] if c != brand_name][:5]
            
            return competitors[:5]  # Return top 5
            
        except Exception as e:
            logger.warning(f"Failed to auto-detect competitors: {e}")
            return ["BMW", "Mercedes-Benz", "Audi", "Ford", "GM"]
    
    def _format_competitive_query(self, template: str, brand_name: str, competitors: List[str]) -> str:
        """Format competitive query template with brand and competitors"""
        competitors_str = ", ".join(competitors[:3])  # Use top 3 competitors
        industry = "automotive"  # Default industry, could be made dynamic
        
        return template.format(
            brand=brand_name,
            competitors=competitors_str,
            industry=industry
        )
    
    async def _extract_competitor_mentions(
        self, 
        response: str, 
        brand_name: str, 
        competitors: List[str],
        ai_model: str,
        query: str
    ) -> List[CompetitorMention]:
        """Extract competitor mentions from AI response"""
        mentions = []
        
        all_companies = [brand_name] + competitors
        
        for company in all_companies:
            mention_count = len(re.findall(rf'\b{re.escape(company)}\b', response, re.IGNORECASE))
            
            if mention_count > 0:
                context_snippets = self._extract_mention_contexts(response, company)
                
                mention_quality = await self._assess_mention_quality(context_snippets, company)
                
                sentiment_score = await self._analyze_mention_sentiment(context_snippets, company)
                
                mention = CompetitorMention(
                    competitor_name=company,
                    mention_count=mention_count,
                    mention_quality=mention_quality,
                    sentiment_score=sentiment_score,
                    context_snippets=context_snippets[:3],  # Keep top 3 contexts
                    ai_model=ai_model,
                    query_used=query
                )
                mentions.append(mention)
        
        return mentions
    
    def _extract_mention_contexts(self, response: str, company: str) -> List[str]:
        """Extract context snippets around company mentions"""
        contexts = []
        
        pattern = rf'\b{re.escape(company)}\b'
        for match in re.finditer(pattern, response, re.IGNORECASE):
            start = max(0, match.start() - 100)
            end = min(len(response), match.end() + 100)
            context = response[start:end].strip()
            contexts.append(context)
        
        return contexts
    
    async def _assess_mention_quality(self, contexts: List[str], company: str) -> float:
        """Assess the quality of mentions based on context"""
        if not contexts:
            return 0.0
        
        try:
            quality_prompt = f"""
            Rate the quality of these mentions of {company} on a scale of 0.0 to 1.0:
            
            {chr(10).join(contexts[:2])}
            
            Consider factors like:
            - Positive vs negative context
            - Detailed vs superficial mention
            - Authoritative vs casual tone
            
            Return only a number between 0.0 and 1.0.
            """
            
            response = self.ai_client_service.query_model_by_name("chatgpt", quality_prompt)
            
            quality_match = re.search(r'(\d+\.?\d*)', response)
            if quality_match:
                return min(1.0, float(quality_match.group(1)))
            
        except Exception as e:
            logger.warning(f"Failed to assess mention quality: {e}")
        
        return 0.5  # Default quality score
    
    async def _analyze_mention_sentiment(self, contexts: List[str], company: str) -> float:
        """Analyze sentiment of company mentions"""
        if not contexts:
            return 0.0
        
        try:
            sentiment_prompt = f"""
            Analyze the sentiment of these mentions of {company}.
            Rate from -1.0 (very negative) to 1.0 (very positive):
            
            {chr(10).join(contexts[:2])}
            
            Return only a number between -1.0 and 1.0.
            """
            
            response = self.ai_client_service.query_model_by_name("chatgpt", sentiment_prompt)
            
            sentiment_match = re.search(r'(-?\d+\.?\d*)', response)
            if sentiment_match:
                return max(-1.0, min(1.0, float(sentiment_match.group(1))))
            
        except Exception as e:
            logger.warning(f"Failed to analyze sentiment: {e}")
        
        return 0.0  # Neutral sentiment
    
    async def _calculate_share_of_voice(
        self, 
        competitor_mentions: List[CompetitorMention], 
        brand_name: str, 
        competitors: List[str]
    ) -> List[ShareOfVoiceResult]:
        """Calculate share of voice for each competitor"""
        results = []
        
        mention_totals = {}
        for mention in competitor_mentions:
            company = mention.competitor_name
            if company not in mention_totals:
                mention_totals[company] = 0
            mention_totals[company] += mention.mention_count
        
        total_mentions = sum(mention_totals.values())
        
        if total_mentions == 0:
            return results
        
        for company in [brand_name] + competitors:
            company_mentions = mention_totals.get(company, 0)
            share_percentage = (company_mentions / total_mentions) * 100
            
            confidence_score = min(1.0, total_mentions / 50.0)  # Higher confidence with more mentions
            
            result = ShareOfVoiceResult(
                brand_name=brand_name,
                competitor_name=company,
                brand_mentions=mention_totals.get(brand_name, 0),
                competitor_mentions=company_mentions,
                total_mentions=total_mentions,
                share_percentage=share_percentage,
                confidence_score=confidence_score,
                ai_model="aggregated",
                query_category="competitive_analysis"
            )
            results.append(result)
        
        return results
    
    async def _calculate_brand_share_percentage(
        self, 
        share_results: List[ShareOfVoiceResult], 
        brand_name: str
    ) -> float:
        """Calculate overall brand share percentage"""
        for result in share_results:
            if result.competitor_name == brand_name:
                return result.share_percentage
        return 0.0
    
    def _determine_brand_position(self, share_percentage: float) -> CompetitorPosition:
        """Determine brand position based on share percentage"""
        if share_percentage >= 40:
            return CompetitorPosition.LEADER
        elif share_percentage >= 25:
            return CompetitorPosition.CHALLENGER
        elif share_percentage >= 10:
            return CompetitorPosition.FOLLOWER
        else:
            return CompetitorPosition.NICHE
    
    def _determine_share_category(self, share_percentage: float) -> ShareOfVoiceCategory:
        """Determine share of voice category"""
        if share_percentage >= 50:
            return ShareOfVoiceCategory.DOMINANT
        elif share_percentage >= 25:
            return ShareOfVoiceCategory.STRONG
        elif share_percentage >= 10:
            return ShareOfVoiceCategory.MODERATE
        elif share_percentage >= 5:
            return ShareOfVoiceCategory.WEAK
        else:
            return ShareOfVoiceCategory.MINIMAL
    
    async def _generate_competitive_insights(
        self, 
        competitor_mentions: List[CompetitorMention], 
        brand_name: str, 
        competitors: List[str]
    ) -> List[str]:
        """Generate competitive insights using AI"""
        try:
            mention_summary = {}
            for mention in competitor_mentions:
                company = mention.competitor_name
                if company not in mention_summary:
                    mention_summary[company] = {
                        "mentions": 0,
                        "quality": 0.0,
                        "sentiment": 0.0
                    }
                mention_summary[company]["mentions"] += mention.mention_count
                mention_summary[company]["quality"] += mention.mention_quality
                mention_summary[company]["sentiment"] += mention.sentiment_score
            
            for company in mention_summary:
                company_mentions = [m for m in competitor_mentions if m.competitor_name == company]
                if company_mentions:
                    mention_summary[company]["quality"] /= len(company_mentions)
                    mention_summary[company]["sentiment"] /= len(company_mentions)
            
            insights_prompt = f"""
            Based on this competitive analysis data for {brand_name}, provide 3-5 key insights:
            
            {mention_summary}
            
            Focus on:
            1. Market positioning opportunities
            2. Competitive advantages/disadvantages
            3. Content strategy recommendations
            
            Return insights as a numbered list.
            """
            
            response = self.ai_client_service.query_model_by_name("chatgpt", insights_prompt)
            
            insights = []
            for line in response.split('\n'):
                line = line.strip()
                if line and (line.startswith(('1.', '2.', '3.', '4.', '5.')) or line.startswith('-')):
                    insight = re.sub(r'^[\d\.\-\s]+', '', line).strip()
                    if insight:
                        insights.append(insight)
            
            return insights
            
        except Exception as e:
            logger.warning(f"Failed to generate competitive insights: {e}")
            return ["Competitive analysis completed with limited insights available."]
    
    async def _calculate_confidence_score(self, competitor_mentions: List[CompetitorMention]) -> float:
        """Calculate overall confidence score for the analysis"""
        if not competitor_mentions:
            return 0.0
        
        total_mentions = sum(m.mention_count for m in competitor_mentions)
        avg_quality = sum(m.mention_quality for m in competitor_mentions) / len(competitor_mentions)
        
        mention_confidence = min(1.0, total_mentions / 20.0)  # Max confidence at 20+ mentions
        quality_confidence = avg_quality
        
        return (mention_confidence + quality_confidence) / 2
    
    async def analyze_competitors(
        self, 
        brand_name: str, 
        brand_id: str,
        workspace_id: str,
        competitors: Optional[List[str]] = None,
        industry: Optional[str] = None
    ) -> CompetitiveAnalysis:
        """Analyze competitors - alias for analyze_competitive_landscape"""
        return await self.analyze_competitive_landscape(
            brand_name, brand_id, workspace_id, competitors, industry
        )

    async def get_competitors_for_brand(self, brand_id: str) -> List[str]:
        """Get competitors for a brand from previous analyses"""
        try:
            analyses = await self.analysis_repo.find_by_field("brand_id", brand_id)
            if analyses:
                latest_analysis = max(analyses, key=lambda x: x.get('created_at', ''))
                return latest_analysis.get('competitors_analyzed', [])
            return ["BMW", "Mercedes-Benz", "Audi", "Ford", "GM"]  # Default competitors
        except Exception as e:
            logger.warning(f"Failed to get competitors for brand {brand_id}: {e}")
            return ["BMW", "Mercedes-Benz", "Audi", "Ford", "GM"]

    async def get_competitive_analysis(self, analysis_id: str) -> Optional[CompetitiveAnalysis]:
        """Retrieve competitive analysis by ID"""
        try:
            data = await self.analysis_repo.find_by_id(analysis_id)
            if not data:
                return None
            
            return data
            
        except Exception as e:
            logger.error(f"Failed to get competitive analysis {analysis_id}: {e}")
            return None
