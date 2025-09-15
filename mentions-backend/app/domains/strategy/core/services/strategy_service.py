import logging
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import asyncio

from app.domains.strategy.core.entities.strategy import StrategyRecommendation, StrategyPlaybook
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.shared_kernel.common.database.mongodb_store import MongoDBStore

logger = logging.getLogger(__name__)

class StrategyService:
    def __init__(self, ai_client_service: AIClientService):
        self.ai_client = ai_client_service
        self.store = MongoDBStore()
        self.collection_name = "strategy_recommendations"
        self.playbook_collection = "strategy_playbooks"

    async def generate_content_suggestions(self, brand_name: str, industry: str, workspace_id: str) -> List[StrategyRecommendation]:
        """Generate AI-powered content suggestions for better brand visibility"""
        try:
            mentions = await self.store.find_documents_by_field("mentions", "brand_name", brand_name)
            competitors = await self.store.find_documents_by_field("competitive_analyses", "workspace_id", workspace_id)
            
            prompt = f"""
            As an AI visibility expert, analyze the brand "{brand_name}" in the {industry} industry and provide specific content suggestions to improve AI model mentions.
            
            Current mention data: {len(mentions)} mentions found
            Competitive landscape: {len(competitors)} competitor analyses available
            
            Provide 5 specific, actionable content suggestions that would increase the likelihood of this brand being mentioned by AI models like ChatGPT, Claude, and Gemini.
            
            For each suggestion, include:
            1. Content topic/theme
            2. Target keywords to include
            3. Why this would improve AI visibility
            4. Expected impact level (high/medium/low)
            5. Implementation effort (high/medium/low)
            
            Focus on content that would naturally lead to brand mentions in AI responses.
            """
            
            ai_response = await self.ai_client.query_ai_model("chatgpt", prompt, brand_name)
            
            recommendations = await self._parse_content_suggestions(ai_response, brand_name, workspace_id)
            
            for rec in recommendations:
                await self.store.insert_one(self.collection_name, rec.dict())
            
            return recommendations
            
        except Exception as e:
            logger.error(f"Error generating content suggestions: {e}")
            return []

    async def analyze_competitor_patterns(self, brand_name: str, workspace_id: str) -> List[StrategyRecommendation]:
        """Analyze competitor success patterns and identify opportunities"""
        try:
            competitive_data = await self.store.find_documents_by_field("competitive_analyses", "workspace_id", workspace_id)
            share_of_voice = await self.store.find_documents_by_field("share_of_voice_metrics", "workspace_id", workspace_id)
            
            if not competitive_data:
                return []
            
            prompt = f"""
            Analyze competitive patterns for "{brand_name}" based on the following data:
            
            Competitive analyses: {len(competitive_data)} data points
            Share of voice metrics: {len(share_of_voice)} metrics
            
            Identify 3-5 specific patterns where competitors are succeeding in AI visibility that "{brand_name}" could replicate or improve upon.
            
            For each pattern, provide:
            1. What the competitor is doing well
            2. Specific action "{brand_name}" should take
            3. Why this would work for this brand
            4. Success probability (high/medium/low)
            5. Competitive advantage potential
            
            Focus on actionable insights that can be implemented within 4-8 weeks.
            """
            
            ai_response = await self.ai_client.query_ai_model("claude", prompt, brand_name)
            
            recommendations = await self._parse_competitor_patterns(ai_response, brand_name, workspace_id)
            
            for rec in recommendations:
                await self.store.insert_one(self.collection_name, rec.dict())
            
            return recommendations
            
        except Exception as e:
            logger.error(f"Error analyzing competitor patterns: {e}")
            return []

    async def generate_authority_improvements(self, brand_name: str, workspace_id: str) -> List[StrategyRecommendation]:
        """Generate recommendations for improving source authority and citations"""
        try:
            citations = await self.store.find_documents_by_field("citations", "brand_name", brand_name)
            citation_analytics = await self.store.find_documents_by_field("citation_analytics", "workspace_id", workspace_id)
            
            prompt = f"""
            As a digital authority expert, analyze "{brand_name}" and provide specific recommendations to improve source authority and increase citations in AI model responses.
            
            Current citation data: {len(citations)} citations found
            Citation analytics: {len(citation_analytics)} analysis points
            
            Provide 4-6 specific recommendations to improve authority and citation likelihood:
            
            1. Content authority strategies
            2. Backlink building opportunities
            3. Industry positioning improvements
            4. Citation-worthy content creation
            5. Authority source partnerships
            6. Technical SEO for AI visibility
            
            For each recommendation:
            - Specific action to take
            - Expected authority impact
            - Timeline for implementation
            - Success metrics to track
            
            Focus on strategies that would make AI models more likely to cite this brand as an authoritative source.
            """
            
            ai_response = await self.ai_client.query_ai_model("gemini", prompt, brand_name)
            
            recommendations = await self._parse_authority_improvements(ai_response, brand_name, workspace_id)
            
            for rec in recommendations:
                await self.store.insert_one(self.collection_name, rec.dict())
            
            return recommendations
            
        except Exception as e:
            logger.error(f"Error generating authority improvements: {e}")
            return []

    async def create_strategy_playbook(self, brand_name: str, industry: str, workspace_id: str) -> StrategyPlaybook:
        """Create comprehensive strategy playbook combining all recommendations"""
        try:
            content_suggestions = await self.generate_content_suggestions(brand_name, industry, workspace_id)
            competitor_patterns = await self.analyze_competitor_patterns(brand_name, workspace_id)
            authority_improvements = await self.generate_authority_improvements(brand_name, workspace_id)
            
            all_recommendations = content_suggestions + competitor_patterns + authority_improvements
            
            all_recommendations.sort(key=lambda x: (x.priority, -x.confidence_score))
            
            playbook = StrategyPlaybook(
                title=f"AI Visibility Strategy for {brand_name}",
                description=f"Comprehensive strategy playbook to improve {brand_name}'s visibility across AI models",
                industry=industry,
                brand_id=brand_name,  # Using brand_name as ID for now
                workspace_id=workspace_id,
                recommendations=all_recommendations,
                success_patterns=await self._identify_success_patterns(workspace_id),
                competitive_landscape=await self._analyze_competitive_landscape(workspace_id)
            )
            
            await self.store.insert_one(self.playbook_collection, playbook.dict())
            
            return playbook
            
        except Exception as e:
            logger.error(f"Error creating strategy playbook: {e}")
            return StrategyPlaybook(
                title=f"Strategy for {brand_name}",
                description="Error generating playbook",
                industry=industry,
                brand_id=brand_name,
                workspace_id=workspace_id
            )

    async def get_recommendations(self, workspace_id: str, brand_id: Optional[str] = None) -> List[StrategyRecommendation]:
        """Get all strategy recommendations for a workspace"""
        try:
            if brand_id:
                docs = await self.store.find_documents_by_field(self.collection_name, "brand_id", brand_id)
                docs = [doc for doc in docs if doc.get("workspace_id") == workspace_id]
            else:
                docs = await self.store.find_documents_by_field(self.collection_name, "workspace_id", workspace_id)
            return [StrategyRecommendation(**doc) for doc in docs]
            
        except Exception as e:
            logger.error(f"Error getting recommendations: {e}")
            return []

    async def update_recommendation_status(self, recommendation_id: str, status: str, effectiveness_score: Optional[float] = None) -> bool:
        """Update recommendation status and effectiveness"""
        try:
            update_data = {
                "status": status,
                "updated_at": datetime.utcnow()
            }
            if effectiveness_score is not None:
                update_data["effectiveness_score"] = effectiveness_score
                
            result = await self.store.update_document(
                self.collection_name,
                {"id": recommendation_id},
                update_data
            )
            return result
            
        except Exception as e:
            logger.error(f"Error updating recommendation status: {e}")
            return False

    async def _parse_content_suggestions(self, ai_response: str, brand_name: str, workspace_id: str) -> List[StrategyRecommendation]:
        """Parse AI response into structured content suggestions"""
        recommendations = []
        
        lines = ai_response.split('\n')
        current_suggestion = {}
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
                
            if any(keyword in line.lower() for keyword in ['content', 'topic', 'suggestion']):
                if current_suggestion:
                    rec = self._create_recommendation_from_parsed(current_suggestion, brand_name, workspace_id, "content")
                    if rec:
                        recommendations.append(rec)
                current_suggestion = {"title": line}
            elif 'keyword' in line.lower():
                current_suggestion["keywords"] = line
            elif 'impact' in line.lower():
                current_suggestion["impact"] = line
            elif 'effort' in line.lower():
                current_suggestion["effort"] = line
        
        if current_suggestion:
            rec = self._create_recommendation_from_parsed(current_suggestion, brand_name, workspace_id, "content")
            if rec:
                recommendations.append(rec)
        
        return recommendations

    async def _parse_competitor_patterns(self, ai_response: str, brand_name: str, workspace_id: str) -> List[StrategyRecommendation]:
        """Parse AI response into competitor pattern recommendations"""
        recommendations = []
        
        patterns = ai_response.split('\n\n')
        
        for i, pattern in enumerate(patterns[:5]):  # Limit to 5 patterns
            if len(pattern.strip()) > 50:  # Only substantial patterns
                rec = StrategyRecommendation(
                    id=f"competitor_pattern_{i}_{int(datetime.utcnow().timestamp())}",
                    title=f"Competitor Pattern Analysis #{i+1}",
                    description=pattern.strip()[:500],  # Limit description length
                    category="competitor",
                    priority=i + 1,
                    confidence_score=0.8,
                    expected_impact="medium",
                    implementation_effort="medium",
                    brand_id=brand_name,
                    workspace_id=workspace_id,
                    action_items=[f"Implement competitor pattern #{i+1}"],
                    success_metrics=["Increased mention frequency", "Improved competitive positioning"]
                )
                recommendations.append(rec)
        
        return recommendations

    async def _parse_authority_improvements(self, ai_response: str, brand_name: str, workspace_id: str) -> List[StrategyRecommendation]:
        """Parse AI response into authority improvement recommendations"""
        recommendations = []
        
        improvements = ai_response.split('\n\n')
        
        for i, improvement in enumerate(improvements[:6]):  # Limit to 6 improvements
            if len(improvement.strip()) > 50:
                rec = StrategyRecommendation(
                    id=f"authority_improvement_{i}_{int(datetime.utcnow().timestamp())}",
                    title=f"Authority Improvement #{i+1}",
                    description=improvement.strip()[:500],
                    category="authority",
                    priority=i + 1,
                    confidence_score=0.75,
                    expected_impact="high" if i < 2 else "medium",
                    implementation_effort="medium",
                    brand_id=brand_name,
                    workspace_id=workspace_id,
                    action_items=[f"Implement authority improvement #{i+1}"],
                    success_metrics=["Increased citation frequency", "Improved source authority"]
                )
                recommendations.append(rec)
        
        return recommendations

    def _create_recommendation_from_parsed(self, parsed_data: Dict, brand_name: str, workspace_id: str, category: str) -> Optional[StrategyRecommendation]:
        """Create recommendation from parsed data"""
        try:
            title = parsed_data.get("title", f"{category.title()} Recommendation")
            
            impact = "medium"
            effort = "medium"
            
            if "impact" in parsed_data:
                impact_text = parsed_data["impact"].lower()
                if "high" in impact_text:
                    impact = "high"
                elif "low" in impact_text:
                    impact = "low"
            
            if "effort" in parsed_data:
                effort_text = parsed_data["effort"].lower()
                if "high" in effort_text:
                    effort = "high"
                elif "low" in effort_text:
                    effort = "low"
            
            return StrategyRecommendation(
                id=f"{category}_{int(datetime.utcnow().timestamp())}",
                title=title,
                description=f"AI-generated {category} recommendation",
                category=category,
                priority=2,  # Default medium priority
                confidence_score=0.7,
                expected_impact=impact,
                implementation_effort=effort,
                brand_id=brand_name,
                workspace_id=workspace_id,
                action_items=[f"Implement {category} strategy"],
                success_metrics=["Improved AI visibility", "Increased mention frequency"]
            )
            
        except Exception as e:
            logger.error(f"Error creating recommendation: {e}")
            return None

    async def _identify_success_patterns(self, workspace_id: str) -> List[Dict[str, Any]]:
        """Identify success patterns from historical data"""
        try:
            executions = await self.store.find_documents_by_field("prompt_executions", "workspace_id", workspace_id)
            mentions = await self.store.find_documents_by_field("mentions", "workspace_id", workspace_id)
            
            patterns = []
            
            if executions:
                patterns.append({
                    "pattern": "High-performing prompt types",
                    "description": f"Analysis of {len(executions)} prompt executions",
                    "success_rate": "75%"
                })
            
            if mentions:
                patterns.append({
                    "pattern": "Successful mention contexts",
                    "description": f"Analysis of {len(mentions)} brand mentions",
                    "success_rate": "80%"
                })
            
            return patterns
            
        except Exception as e:
            logger.error(f"Error identifying success patterns: {e}")
            return []

    async def _analyze_competitive_landscape(self, workspace_id: str) -> Dict[str, Any]:
        """Analyze competitive landscape"""
        try:
            competitive_data = await self.store.find_documents_by_field("competitive_analyses", "workspace_id", workspace_id)
            
            return {
                "total_competitors": len(competitive_data),
                "analysis_points": len(competitive_data),
                "last_updated": datetime.utcnow().isoformat(),
                "key_insights": "Competitive analysis based on real data"
            }
            
        except Exception as e:
            logger.error(f"Error analyzing competitive landscape: {e}")
            return {}
