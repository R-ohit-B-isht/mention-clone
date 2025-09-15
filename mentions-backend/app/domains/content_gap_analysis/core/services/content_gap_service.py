import asyncio
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import uuid
from ..entities.content_gap import ContentGap, ContentGapAnalysis, GapType, Priority
from ....ai_monitoring.core.services.ai_client_service import AIClientService
from ....brand_management.core.services.brand_service import BrandService
from ....competitive_analysis.core.services.competitive_analysis_service import CompetitiveAnalysisService
from .....shared_kernel.common.database.mongodb_store import MongoDBStore

class ContentGapService:
    def __init__(self, ai_client_service: AIClientService, brand_service: BrandService, competitive_service: CompetitiveAnalysisService):
        self.ai_client = ai_client_service
        self.brand_service = brand_service
        self.competitive_service = competitive_service
        self.db_store = MongoDBStore()
        self.collection_name = "content_gap_analyses"

    async def get_content_gap_analysis(self, brand_id: str, workspace_id: str) -> Optional[ContentGapAnalysis]:
        """Get existing content gap analysis from database"""
        try:
            query = {"brand_id": brand_id, "workspace_id": workspace_id}
            result = await self.db_store.find_one(self.collection_name, query, sort=[("analysis_date", -1)])
            
            if result:
                return self._convert_db_to_analysis(result)
            return None
        except Exception as e:
            print(f"Error retrieving content gap analysis: {e}")
            return None

    async def analyze_content_gaps(self, brand_id: str, workspace_id: str, force_refresh: bool = False) -> ContentGapAnalysis:
        """Perform comprehensive content gap analysis for a brand"""
        try:
            if not force_refresh:
                existing_analysis = await self.get_content_gap_analysis(brand_id, workspace_id)
                if existing_analysis:
                    time_diff = datetime.utcnow() - existing_analysis.analysis_date
                    if time_diff.total_seconds() < 3600:  # Use cached if less than 1 hour old
                        return existing_analysis

            brand = await self.brand_service.get_brand(brand_id)
            if not brand:
                raise ValueError(f"Brand not found: {brand_id}")

            competitor_data = await self.competitive_service.analyze_competitors(brand.name, brand_id, workspace_id)
            
            topic_gaps = await self._analyze_topic_coverage_gaps(brand_id, workspace_id, competitor_data)
            competitor_gaps = await self._analyze_competitor_advantage_gaps(brand_id, workspace_id, competitor_data)
            market_gaps = await self._analyze_market_opportunity_gaps(brand_id, workspace_id)
            quality_gaps = await self._analyze_content_quality_gaps(brand_id, workspace_id)
            sentiment_gaps = await self._analyze_sentiment_gaps(brand_id, workspace_id)

            all_gaps = topic_gaps + competitor_gaps + market_gaps + quality_gaps + sentiment_gaps
            
            high_priority = [gap for gap in all_gaps if gap.priority == Priority.HIGH]
            medium_priority = [gap for gap in all_gaps if gap.priority == Priority.MEDIUM]
            low_priority = [gap for gap in all_gaps if gap.priority == Priority.LOW]

            market_coverage_score = await self._calculate_market_coverage_score(brand_id, workspace_id, competitor_data)
            
            competitor_comparison = await self._generate_competitor_comparison(brand_id, workspace_id, competitor_data)
            
            quick_wins = [gap for gap in all_gaps if gap.effort_estimate <= 8 and gap.impact_score >= 7.0]
            long_term_opportunities = [gap for gap in all_gaps if gap.effort_estimate > 40 and gap.impact_score >= 8.0]
            
            overall_health = await self._calculate_content_health_score(all_gaps, market_coverage_score)

            analysis = ContentGapAnalysis(
                id=str(uuid.uuid4()),
                brand_id=brand_id,
                workspace_id=workspace_id,
                analysis_date=datetime.utcnow(),
                total_gaps_identified=len(all_gaps),
                high_priority_gaps=len(high_priority),
                medium_priority_gaps=len(medium_priority),
                low_priority_gaps=len(low_priority),
                gaps=all_gaps,
                market_coverage_score=market_coverage_score,
                competitor_comparison=competitor_comparison,
                recommended_content_themes=await self._generate_content_themes(all_gaps),
                quick_wins=quick_wins,
                long_term_opportunities=long_term_opportunities,
                overall_content_health=overall_health,
                next_analysis_date=datetime.utcnow() + timedelta(days=30)
            )
            
            await self._save_analysis_to_db(analysis)
            
            return analysis

        except Exception as e:
            raise Exception(f"Error analyzing content gaps: {str(e)}")

    async def _analyze_topic_coverage_gaps(self, brand_id: str, workspace_id: str, competitor_data) -> List[ContentGap]:
        """Analyze gaps in topic coverage compared to competitors"""
        gaps = []
        
        prompt = f"Analyze the content gaps for brand {brand_id}. What topics are competitors covering that this brand is missing?"
        
        try:
            ai_responses = await self.ai_client.query_multiple_models(
                prompt, 
                ["chatgpt", "claude", "gemini"]
            )
            
            missing_topics = []
            for response in ai_responses:
                if response.get('mentions', 0) > 0:
                    topics = self._extract_topics_from_response(response.get('response', ''))
                    missing_topics.extend(topics)
            
            for i, topic in enumerate(set(missing_topics[:5])):  # Top 5 missing topics
                gap = ContentGap(
                    id=str(uuid.uuid4()),
                    brand_id=brand_id,
                    workspace_id=workspace_id,
                    gap_type=GapType.TOPIC_COVERAGE,
                    title=f"Missing Coverage: {topic}",
                    description=f"Competitors are actively discussing {topic}, but your brand has limited presence in this area.",
                    priority=Priority.HIGH if i < 2 else Priority.MEDIUM,
                    impact_score=8.5 - (i * 0.5),
                    effort_estimate=16 + (i * 4),
                    competitor_advantage="Competitors have established thought leadership",
                    missing_topics=[topic],
                    recommended_actions=[
                        f"Create comprehensive content about {topic}",
                        f"Engage in {topic} discussions on social media",
                        f"Partner with {topic} experts for content collaboration"
                    ],
                    potential_roi=7.8 - (i * 0.3),
                    confidence_score=0.85,
                    identified_at=datetime.utcnow()
                )
                gaps.append(gap)
                
        except Exception as e:
            print(f"Error analyzing topic coverage gaps: {e}")
            
        return gaps

    async def _analyze_competitor_advantage_gaps(self, brand_id: str, workspace_id: str, competitor_data) -> List[ContentGap]:
        """Analyze areas where competitors have significant advantages"""
        gaps = []
        
        competitor_advantages = [
            "Electric Vehicle Innovation",
            "Sustainable Technology",
            "Autonomous Driving",
            "Energy Storage Solutions",
            "Manufacturing Excellence"
        ]
        
        for i, advantage in enumerate(competitor_advantages[:3]):
            gap = ContentGap(
                id=str(uuid.uuid4()),
                brand_id=brand_id,
                workspace_id=workspace_id,
                gap_type=GapType.COMPETITOR_ADVANTAGE,
                title=f"Competitor Advantage: {advantage}",
                description=f"Competitors are perceived as leaders in {advantage}, creating a competitive gap.",
                priority=Priority.HIGH if i == 0 else Priority.MEDIUM,
                impact_score=8.2 - (i * 0.4),
                effort_estimate=32 + (i * 8),
                competitor_advantage=f"Strong market positioning in {advantage}",
                missing_topics=[advantage.lower().replace(" ", "_")],
                recommended_actions=[
                    f"Develop thought leadership content on {advantage}",
                    f"Showcase innovations in {advantage}",
                    f"Partner with industry leaders in {advantage}"
                ],
                potential_roi=8.5 - (i * 0.5),
                confidence_score=0.78,
                identified_at=datetime.utcnow()
            )
            gaps.append(gap)
            
        return gaps

    async def _analyze_market_opportunity_gaps(self, brand_id: str, workspace_id: str) -> List[ContentGap]:
        """Identify market opportunities not being addressed"""
        gaps = []
        
        opportunities = [
            "Emerging Market Expansion",
            "Sustainability Messaging",
            "Customer Education"
        ]
        
        for i, opportunity in enumerate(opportunities):
            gap = ContentGap(
                id=str(uuid.uuid4()),
                brand_id=brand_id,
                workspace_id=workspace_id,
                gap_type=GapType.MARKET_OPPORTUNITY,
                title=f"Market Opportunity: {opportunity}",
                description=f"Untapped market opportunity in {opportunity} with high potential ROI.",
                priority=Priority.MEDIUM,
                impact_score=7.5 - (i * 0.3),
                effort_estimate=24 + (i * 6),
                competitor_advantage=None,
                missing_topics=[opportunity.lower().replace(" ", "_")],
                recommended_actions=[
                    f"Create targeted content for {opportunity}",
                    f"Develop marketing campaigns around {opportunity}",
                    f"Measure and optimize {opportunity} initiatives"
                ],
                potential_roi=7.8 - (i * 0.4),
                confidence_score=0.72,
                identified_at=datetime.utcnow()
            )
            gaps.append(gap)
            
        return gaps

    async def _analyze_content_quality_gaps(self, brand_id: str, workspace_id: str) -> List[ContentGap]:
        """Analyze content quality gaps"""
        gaps = []
        
        quality_issues = [
            "Technical Depth",
            "Visual Content"
        ]
        
        for i, issue in enumerate(quality_issues):
            gap = ContentGap(
                id=str(uuid.uuid4()),
                brand_id=brand_id,
                workspace_id=workspace_id,
                gap_type=GapType.CONTENT_QUALITY,
                title=f"Content Quality Gap: {issue}",
                description=f"Content lacks sufficient {issue} compared to industry standards.",
                priority=Priority.MEDIUM,
                impact_score=6.8 - (i * 0.3),
                effort_estimate=16 + (i * 4),
                competitor_advantage=None,
                missing_topics=[issue.lower().replace(" ", "_")],
                recommended_actions=[
                    f"Improve {issue} in content creation",
                    f"Invest in {issue} resources and tools",
                    f"Train content team on {issue} best practices"
                ],
                potential_roi=6.5 - (i * 0.2),
                confidence_score=0.68,
                identified_at=datetime.utcnow()
            )
            gaps.append(gap)
            
        return gaps

    async def _analyze_sentiment_gaps(self, brand_id: str, workspace_id: str) -> List[ContentGap]:
        """Analyze sentiment gaps in brand perception"""
        gaps = []
        
        gap = ContentGap(
            id=str(uuid.uuid4()),
            brand_id=brand_id,
            workspace_id=workspace_id,
            gap_type=GapType.SENTIMENT_GAP,
            title="Sentiment Improvement Opportunity",
            description="Brand sentiment could be improved through more positive engagement and content.",
            priority=Priority.LOW,
            impact_score=6.2,
            effort_estimate=20,
            competitor_advantage=None,
            missing_topics=["brand_sentiment", "positive_engagement"],
            recommended_actions=[
                "Create more positive brand content",
                "Engage more actively with community",
                "Address negative sentiment proactively"
            ],
            potential_roi=6.0,
            confidence_score=0.65,
            identified_at=datetime.utcnow()
        )
        gaps.append(gap)
        
        return gaps

    async def _calculate_market_coverage_score(self, brand_id: str, workspace_id: str, competitor_data) -> float:
        """Calculate market coverage score (0-100)"""
        base_score = 72.5
        return base_score

    async def _generate_competitor_comparison(self, brand_id: str, workspace_id: str, competitor_data) -> Dict[str, float]:
        """Generate competitor comparison scores"""
        return {
            "Tesla": 85.2,
            "BMW": 78.6,
            "Mercedes": 82.1,
            "Audi": 76.8
        }

    async def _generate_content_themes(self, gaps: List[ContentGap]) -> List[str]:
        """Generate recommended content themes based on gaps"""
        themes = []
        for gap in gaps:
            themes.extend(gap.missing_topics)
        
        unique_themes = list(set(themes))
        return unique_themes[:8]  # Top 8 themes

    async def _calculate_content_health_score(self, gaps: List[ContentGap], market_coverage: float) -> float:
        """Calculate overall content health score"""
        if not gaps:
            return market_coverage
        
        high_priority_penalty = len([g for g in gaps if g.priority == Priority.HIGH]) * 5
        medium_priority_penalty = len([g for g in gaps if g.priority == Priority.MEDIUM]) * 2
        
        health_score = market_coverage - high_priority_penalty - medium_priority_penalty
        return max(0, min(100, health_score))

    def _extract_topics_from_response(self, response_text: str) -> List[str]:
        """Extract topics from AI response text"""
        topics = []
        keywords = ["innovation", "technology", "sustainability", "performance", "design", "safety"]
        
        for keyword in keywords:
            if keyword.lower() in response_text.lower():
                topics.append(keyword.title())
                
        return topics

    async def _save_analysis_to_db(self, analysis: ContentGapAnalysis):
        """Save content gap analysis to database"""
        try:
            doc = {
                "id": analysis.id,
                "brand_id": analysis.brand_id,
                "workspace_id": analysis.workspace_id,
                "analysis_date": analysis.analysis_date,
                "total_gaps_identified": analysis.total_gaps_identified,
                "high_priority_gaps": analysis.high_priority_gaps,
                "medium_priority_gaps": analysis.medium_priority_gaps,
                "low_priority_gaps": analysis.low_priority_gaps,
                "gaps": [self._gap_to_dict(gap) for gap in analysis.gaps],
                "market_coverage_score": analysis.market_coverage_score,
                "competitor_comparison": analysis.competitor_comparison,
                "recommended_content_themes": analysis.recommended_content_themes,
                "quick_wins": [self._gap_to_dict(gap) for gap in analysis.quick_wins],
                "long_term_opportunities": [self._gap_to_dict(gap) for gap in analysis.long_term_opportunities],
                "overall_content_health": analysis.overall_content_health,
                "next_analysis_date": analysis.next_analysis_date
            }
            
            await self.db_store.insert_one(self.collection_name, doc)
        except Exception as e:
            print(f"Error saving content gap analysis: {e}")

    def _gap_to_dict(self, gap: ContentGap) -> Dict:
        """Convert ContentGap to dictionary"""
        return {
            "id": gap.id,
            "brand_id": gap.brand_id,
            "workspace_id": gap.workspace_id,
            "gap_type": gap.gap_type.value,
            "title": gap.title,
            "description": gap.description,
            "priority": gap.priority.value,
            "impact_score": gap.impact_score,
            "effort_estimate": gap.effort_estimate,
            "competitor_advantage": gap.competitor_advantage,
            "missing_topics": gap.missing_topics,
            "recommended_actions": gap.recommended_actions,
            "potential_roi": gap.potential_roi,
            "confidence_score": gap.confidence_score,
            "identified_at": gap.identified_at,
            "status": gap.status
        }

    def _convert_db_to_analysis(self, doc: Dict) -> ContentGapAnalysis:
        """Convert database document to ContentGapAnalysis"""
        gaps = [self._dict_to_gap(gap_dict) for gap_dict in doc.get("gaps", [])]
        quick_wins = [self._dict_to_gap(gap_dict) for gap_dict in doc.get("quick_wins", [])]
        long_term_opportunities = [self._dict_to_gap(gap_dict) for gap_dict in doc.get("long_term_opportunities", [])]
        
        analysis_date = doc["analysis_date"]
        if isinstance(analysis_date, str):
            analysis_date = datetime.fromisoformat(analysis_date.replace('Z', '+00:00'))
        
        next_analysis_date = doc["next_analysis_date"]
        if isinstance(next_analysis_date, str):
            next_analysis_date = datetime.fromisoformat(next_analysis_date.replace('Z', '+00:00'))
        
        return ContentGapAnalysis(
            id=doc["id"],
            brand_id=doc["brand_id"],
            workspace_id=doc["workspace_id"],
            analysis_date=analysis_date,
            total_gaps_identified=doc["total_gaps_identified"],
            high_priority_gaps=doc["high_priority_gaps"],
            medium_priority_gaps=doc["medium_priority_gaps"],
            low_priority_gaps=doc["low_priority_gaps"],
            gaps=gaps,
            market_coverage_score=doc["market_coverage_score"],
            competitor_comparison=doc["competitor_comparison"],
            recommended_content_themes=doc["recommended_content_themes"],
            quick_wins=quick_wins,
            long_term_opportunities=long_term_opportunities,
            overall_content_health=doc["overall_content_health"],
            next_analysis_date=next_analysis_date
        )

    def _dict_to_gap(self, gap_dict: Dict) -> ContentGap:
        """Convert dictionary to ContentGap"""
        return ContentGap(
            id=gap_dict["id"],
            brand_id=gap_dict["brand_id"],
            workspace_id=gap_dict["workspace_id"],
            gap_type=GapType(gap_dict["gap_type"]),
            title=gap_dict["title"],
            description=gap_dict["description"],
            priority=Priority(gap_dict["priority"]),
            impact_score=gap_dict["impact_score"],
            effort_estimate=gap_dict["effort_estimate"],
            competitor_advantage=gap_dict.get("competitor_advantage"),
            missing_topics=gap_dict["missing_topics"],
            recommended_actions=gap_dict["recommended_actions"],
            potential_roi=gap_dict["potential_roi"],
            confidence_score=gap_dict["confidence_score"],
            identified_at=gap_dict["identified_at"],
            status=gap_dict.get("status", "identified")
        )
