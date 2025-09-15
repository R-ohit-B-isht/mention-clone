import asyncio
import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import logging
from dataclasses import asdict

from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.domains.brand_management.core.services.brand_service import BrandService
from app.domains.competitive_analysis.core.services.competitive_analysis_service import CompetitiveAnalysisService
from app.domains.content_gap_analysis.core.services.content_gap_service import ContentGapService
from app.domains.geo_strategy.core.entities.geo_strategy import (
    GEOStrategy, GEORecommendation, CompetitorGap, KeywordOpportunity,
    StrategyType, Priority, ImplementationStatus, StrategyImplementationPlan
)
from app.shared_kernel.common.database.mongodb_store import MongoDBManager, MongoDBStore

logger = logging.getLogger(__name__)

class GEOStrategyService:
    def __init__(self, ai_client_service: AIClientService, brand_service: BrandService, 
                 competitive_analysis_service: CompetitiveAnalysisService,
                 content_gap_service: ContentGapService):
        self.ai_client_service = ai_client_service
        self.brand_service = brand_service
        self.competitive_analysis_service = competitive_analysis_service
        self.content_gap_service = content_gap_service
        self.db = MongoDBManager()
        self.geo_strategy_repo = self.db.get_repository('geo_strategies', GEOStrategy)
        self.mongo_store = MongoDBStore()

    async def generate_geo_strategy(self, brand_id: str, workspace_id: str) -> GEOStrategy:
        """Generate comprehensive GEO strategy for a brand"""
        try:
            brand = await self.brand_service.get_brand(brand_id)
            if not brand:
                raise ValueError(f"Brand {brand_id} not found")

            competitive_analysis = await self.competitive_analysis_service.analyze_competitors(brand.name, brand_id, workspace_id)
            content_gaps = await self.content_gap_service.analyze_content_gaps(brand_id, workspace_id)
            
            recommendations = await self._generate_recommendations(brand, competitive_analysis, content_gaps)
            competitor_gaps = await self._identify_competitor_gaps(brand, competitive_analysis)
            keyword_opportunities = await self._identify_keyword_opportunities(brand, content_gaps)
            
            overall_score = await self._calculate_strategy_score(recommendations, competitor_gaps, keyword_opportunities)
            priority = self._determine_implementation_priority(overall_score, recommendations)
            timeline = self._estimate_timeline(recommendations)
            visibility_increase = await self._estimate_visibility_increase(recommendations, brand)
            
            strategy = GEOStrategy(
                id=str(uuid.uuid4()),
                brand_id=brand_id,
                workspace_id=workspace_id,
                strategy_name=f"GEO Strategy for {brand.name}",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
                recommendations=recommendations,
                competitor_gaps=competitor_gaps,
                keyword_opportunities=keyword_opportunities,
                overall_strategy_score=overall_score,
                implementation_priority=priority,
                estimated_timeline_weeks=timeline,
                expected_visibility_increase=visibility_increase,
                analysis_date=datetime.utcnow(),
                next_review_date=datetime.utcnow() + timedelta(weeks=4),
                strategy_version="1.0"
            )
            
            strategy_dict = asdict(strategy)
            
            if 'implementation_priority' in strategy_dict and hasattr(strategy_dict['implementation_priority'], 'value'):
                strategy_dict['implementation_priority'] = strategy_dict['implementation_priority'].value
            elif 'implementation_priority' in strategy_dict:
                strategy_dict['implementation_priority'] = str(strategy_dict['implementation_priority'])
            
            # Handle enum serialization for recommendations
            for rec in strategy_dict.get('recommendations', []):
                if 'strategy_type' in rec and hasattr(rec['strategy_type'], 'value'):
                    rec['strategy_type'] = rec['strategy_type'].value
                if 'priority' in rec and hasattr(rec['priority'], 'value'):
                    rec['priority'] = rec['priority'].value
                if 'status' in rec and hasattr(rec['status'], 'value'):
                    rec['status'] = rec['status'].value
            
            strategy_repo_dict = self.db.get_repository('geo_strategies', dict)
            await strategy_repo_dict.save(strategy_dict)
            
            logger.info(f"Generated GEO strategy for brand {brand_id} with {len(recommendations)} recommendations")
            return strategy
            
        except Exception as e:
            logger.error(f"Error generating GEO strategy: {str(e)}")
            raise

    async def _generate_recommendations(self, brand, competitive_analysis, content_gaps) -> List[GEORecommendation]:
        """Generate AI-powered GEO recommendations"""
        try:
            context = f"""
            Brand: {brand.name}
            Industry: {brand.industry}
            Description: {brand.description}
            
            Competitive Analysis Summary:
            - Total competitors analyzed: {len(competitive_analysis.competitor_mentions)}
            - Brand visibility score: {competitive_analysis.brand_visibility_score}
            
            Content Gaps Summary:
            - Total gaps identified: {content_gaps.total_gaps_identified}
            - High priority gaps: {content_gaps.high_priority_gaps}
            - Market coverage score: {content_gaps.market_coverage_score}
            """
            
            prompt = f"""
            Based on the following brand and competitive analysis, generate 5-8 specific GEO (Generative Engine Optimization) recommendations to improve the brand's visibility in AI-powered search results.

            {context}

            For each recommendation, provide:
            1. Strategy type (content_optimization, keyword_targeting, competitive_positioning, brand_awareness, or thought_leadership)
            2. Clear title and description
            3. Priority level (high, medium, low)
            4. Impact score (0-100)
            5. Effort estimate in hours
            6. Expected ROI percentage
            7. Target keywords (3-5 relevant keywords)
            8. Target AI models (ChatGPT, Claude, Gemini, Perplexity)
            9. Implementation steps (3-5 specific actions)
            10. Success metrics (2-3 measurable outcomes)
            11. Timeline in weeks
            12. Confidence score (0-100)

            Focus on actionable, specific recommendations that will improve AI search visibility.
            """
            
            response = await self.ai_client_service.generate_response("gpt-4", prompt)
            recommendations = await self._parse_recommendations_response(response, brand.id)
            
            return recommendations
            
        except Exception as e:
            logger.error(f"Error generating recommendations: {str(e)}")
            return self._get_default_recommendations(brand.id)

    async def _parse_recommendations_response(self, response: str, brand_id: str) -> List[GEORecommendation]:
        """Parse AI response into structured recommendations"""
        recommendations = []
        
        try:
            lines = response.split('\n')
            current_rec = {}
            
            for line in lines:
                line = line.strip()
                if not line:
                    continue
                    
                if line.startswith('1.') or line.startswith('2.') or line.startswith('3.') or \
                   line.startswith('4.') or line.startswith('5.') or line.startswith('6.') or \
                   line.startswith('7.') or line.startswith('8.'):
                    
                    if current_rec:
                        rec = self._create_recommendation_from_parsed_data(current_rec, brand_id)
                        if rec:
                            recommendations.append(rec)
                    
                    current_rec = {'title': line[2:].strip()}
                
                elif 'strategy type:' in line.lower():
                    strategy_type = line.split(':')[1].strip().lower()
                    current_rec['strategy_type'] = strategy_type
                elif 'priority:' in line.lower():
                    priority = line.split(':')[1].strip().lower()
                    current_rec['priority'] = priority
                elif 'impact score:' in line.lower():
                    try:
                        impact = float(line.split(':')[1].strip())
                        current_rec['impact_score'] = impact
                    except:
                        current_rec['impact_score'] = 75.0
            
            if current_rec:
                rec = self._create_recommendation_from_parsed_data(current_rec, brand_id)
                if rec:
                    recommendations.append(rec)
            
            if not recommendations:
                recommendations = self._get_default_recommendations(brand_id)
                
        except Exception as e:
            logger.error(f"Error parsing recommendations: {str(e)}")
            recommendations = self._get_default_recommendations(brand_id)
        
        return recommendations[:8]  # Limit to 8 recommendations

    def _create_recommendation_from_parsed_data(self, data: Dict, brand_id: str) -> Optional[GEORecommendation]:
        """Create recommendation from parsed data"""
        try:
            strategy_type_map = {
                'content_optimization': StrategyType.CONTENT_OPTIMIZATION,
                'keyword_targeting': StrategyType.KEYWORD_TARGETING,
                'competitive_positioning': StrategyType.COMPETITIVE_POSITIONING,
                'brand_awareness': StrategyType.BRAND_AWARENESS,
                'thought_leadership': StrategyType.THOUGHT_LEADERSHIP
            }
            
            priority_map = {
                'high': Priority.HIGH,
                'medium': Priority.MEDIUM,
                'low': Priority.LOW
            }
            
            return GEORecommendation(
                id=str(uuid.uuid4()),
                strategy_type=strategy_type_map.get(data.get('strategy_type', 'content_optimization'), StrategyType.CONTENT_OPTIMIZATION),
                title=data.get('title', 'GEO Recommendation'),
                description=data.get('description', 'Improve AI search visibility through strategic optimization'),
                priority=priority_map.get(data.get('priority', 'medium'), Priority.MEDIUM),
                impact_score=data.get('impact_score', 75.0),
                effort_estimate=data.get('effort_estimate', 40),
                expected_roi=data.get('expected_roi', 150.0),
                target_keywords=data.get('target_keywords', ['AI search', 'brand visibility', 'optimization']),
                target_ai_models=data.get('target_ai_models', ['ChatGPT', 'Claude', 'Gemini']),
                implementation_steps=data.get('implementation_steps', [
                    'Analyze current content gaps',
                    'Develop optimization strategy',
                    'Implement content improvements',
                    'Monitor and measure results'
                ]),
                success_metrics=data.get('success_metrics', [
                    'Increased AI search mentions',
                    'Improved brand visibility score'
                ]),
                timeline_weeks=data.get('timeline_weeks', 6),
                confidence_score=data.get('confidence_score', 80.0),
                created_at=datetime.utcnow(),
                status=ImplementationStatus.PENDING
            )
        except Exception as e:
            logger.error(f"Error creating recommendation: {str(e)}")
            return None

    def _get_default_recommendations(self, brand_id: str) -> List[GEORecommendation]:
        """Get default recommendations if AI generation fails"""
        return [
            GEORecommendation(
                id=str(uuid.uuid4()),
                strategy_type=StrategyType.CONTENT_OPTIMIZATION,
                title="Optimize Content for AI Search Queries",
                description="Enhance existing content to better match AI search patterns and user intent",
                priority=Priority.HIGH,
                impact_score=85.0,
                effort_estimate=60,
                expected_roi=200.0,
                target_keywords=['AI search optimization', 'content strategy', 'brand visibility'],
                target_ai_models=['ChatGPT', 'Claude', 'Gemini', 'Perplexity'],
                implementation_steps=[
                    'Audit existing content for AI search compatibility',
                    'Identify high-impact optimization opportunities',
                    'Implement structured data and semantic markup',
                    'Create AI-friendly content formats',
                    'Monitor AI search performance'
                ],
                success_metrics=[
                    'Increased mentions in AI responses',
                    'Higher content relevance scores',
                    'Improved brand positioning'
                ],
                timeline_weeks=8,
                confidence_score=90.0,
                created_at=datetime.utcnow(),
                status=ImplementationStatus.PENDING
            ),
            GEORecommendation(
                id=str(uuid.uuid4()),
                strategy_type=StrategyType.COMPETITIVE_POSITIONING,
                title="Develop Competitive Differentiation Strategy",
                description="Position brand uniquely against competitors in AI search results",
                priority=Priority.HIGH,
                impact_score=80.0,
                effort_estimate=45,
                expected_roi=175.0,
                target_keywords=['competitive advantage', 'brand differentiation', 'market positioning'],
                target_ai_models=['ChatGPT', 'Claude', 'Gemini'],
                implementation_steps=[
                    'Analyze competitor AI search presence',
                    'Identify differentiation opportunities',
                    'Develop unique value propositions',
                    'Create competitive content strategy'
                ],
                success_metrics=[
                    'Improved competitive positioning',
                    'Increased brand preference in AI responses'
                ],
                timeline_weeks=6,
                confidence_score=85.0,
                created_at=datetime.utcnow(),
                status=ImplementationStatus.PENDING
            )
        ]

    async def _identify_competitor_gaps(self, brand, competitive_analysis) -> List[CompetitorGap]:
        """Identify gaps where competitors are outperforming"""
        gaps = []
        
        try:
            for competitor in competitive_analysis.competitor_mentions[:5]:  # Top 5 competitors
                gap = CompetitorGap(
                    competitor_name=competitor.competitor_name,
                    gap_description=f"Competitor has stronger presence in AI search results",
                    opportunity_score=75.0,
                    recommended_actions=[
                        f"Analyze {competitor.competitor_name}'s content strategy",
                        "Identify their key messaging themes",
                        "Develop counter-positioning strategy"
                    ],
                    target_queries=[
                        f"Best alternative to {competitor.competitor_name}",
                        f"Compare {brand.name} vs {competitor.competitor_name}",
                        f"{brand.industry} solutions"
                    ]
                )
                gaps.append(gap)
        except Exception as e:
            logger.error(f"Error identifying competitor gaps: {str(e)}")
        
        return gaps

    async def _identify_keyword_opportunities(self, brand, content_gaps) -> List[KeywordOpportunity]:
        """Identify keyword opportunities from content gaps"""
        opportunities = []
        
        try:
            for gap in content_gaps.gaps[:10]:  # Top 10 gaps
                for topic in gap.missing_topics[:3]:  # Top 3 topics per gap
                    opportunity = KeywordOpportunity(
                        keyword=topic,
                        search_volume=1000,  # Would be fetched from keyword research API
                        competition_level="medium",
                        current_ranking=None,
                        opportunity_score=gap.impact_score,
                        recommended_content_type="blog_post"
                    )
                    opportunities.append(opportunity)
        except Exception as e:
            logger.error(f"Error identifying keyword opportunities: {str(e)}")
        
        return opportunities[:15]  # Limit to 15 opportunities

    async def _calculate_strategy_score(self, recommendations: List[GEORecommendation], 
                                      competitor_gaps: List[CompetitorGap],
                                      keyword_opportunities: List[KeywordOpportunity]) -> float:
        """Calculate overall strategy score"""
        try:
            if not recommendations:
                return 0.0
            
            rec_score = sum(rec.impact_score * rec.confidence_score / 100 for rec in recommendations) / len(recommendations)
            gap_score = sum(gap.opportunity_score for gap in competitor_gaps) / max(len(competitor_gaps), 1)
            keyword_score = sum(opp.opportunity_score for opp in keyword_opportunities) / max(len(keyword_opportunities), 1)
            
            overall_score = (rec_score * 0.5) + (gap_score * 0.3) + (keyword_score * 0.2)
            return min(overall_score, 100.0)
            
        except Exception as e:
            logger.error(f"Error calculating strategy score: {str(e)}")
            return 75.0

    def _determine_implementation_priority(self, score: float, recommendations: List[GEORecommendation]) -> Priority:
        """Determine implementation priority based on score and recommendations"""
        high_priority_count = sum(1 for rec in recommendations if rec.priority == Priority.HIGH)
        
        if score >= 80 or high_priority_count >= 3:
            return Priority.HIGH
        elif score >= 60 or high_priority_count >= 1:
            return Priority.MEDIUM
        else:
            return Priority.LOW

    def _estimate_timeline(self, recommendations: List[GEORecommendation]) -> int:
        """Estimate implementation timeline in weeks"""
        if not recommendations:
            return 12
        
        max_timeline = max(rec.timeline_weeks for rec in recommendations)
        avg_timeline = sum(rec.timeline_weeks for rec in recommendations) / len(recommendations)
        
        return min(max_timeline, int(avg_timeline * 1.5))

    async def _estimate_visibility_increase(self, recommendations: List[GEORecommendation], brand) -> float:
        """Estimate expected visibility increase percentage"""
        try:
            if not recommendations:
                return 0.0
            
            total_impact = sum(rec.impact_score * rec.expected_roi / 100 for rec in recommendations)
            avg_impact = total_impact / len(recommendations)
            
            visibility_increase = min(avg_impact * 0.6, 150.0)
            return visibility_increase
            
        except Exception as e:
            logger.error(f"Error estimating visibility increase: {str(e)}")
            return 50.0

    async def get_strategy_by_brand(self, brand_id: str, workspace_id: str) -> Optional[GEOStrategy]:
        """Get existing strategy for a brand"""
        try:
            result = await self.mongo_store.find_one('geo_strategies', {
                'brand_id': brand_id,
                'workspace_id': workspace_id
            })
            
            if result:
                logger.info(f"Found result type: {type(result)}, keys: {list(result.keys()) if hasattr(result, 'keys') else 'No keys method'}")
                return self._dict_to_strategy(result)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting strategy: {str(e)}")
            return None

    def _dict_to_strategy(self, data: Dict) -> GEOStrategy:
        """Convert dictionary back to GEOStrategy object"""
        recommendations = []
        for rec in data.get('recommendations', []):
            rec_copy = rec.copy()
            if 'strategy_type' in rec_copy and isinstance(rec_copy['strategy_type'], str):
                rec_copy['strategy_type'] = StrategyType(rec_copy['strategy_type'])
            if 'priority' in rec_copy and isinstance(rec_copy['priority'], str):
                rec_copy['priority'] = Priority(rec_copy['priority'])
            if 'status' in rec_copy and isinstance(rec_copy['status'], str):
                rec_copy['status'] = ImplementationStatus(rec_copy['status'])
            recommendations.append(GEORecommendation(**rec_copy))
        
        competitor_gaps = [
            CompetitorGap(**gap) for gap in data.get('competitor_gaps', [])
        ]
        keyword_opportunities = [
            KeywordOpportunity(**opp) for opp in data.get('keyword_opportunities', [])
        ]
        
        return GEOStrategy(
            id=data['id'],
            brand_id=data['brand_id'],
            workspace_id=data['workspace_id'],
            strategy_name=data['strategy_name'],
            created_at=datetime.fromisoformat(data['created_at']) if isinstance(data['created_at'], str) else data['created_at'],
            updated_at=datetime.fromisoformat(data['updated_at']) if isinstance(data['updated_at'], str) else data['updated_at'],
            recommendations=recommendations,
            competitor_gaps=competitor_gaps,
            keyword_opportunities=keyword_opportunities,
            overall_strategy_score=data['overall_strategy_score'],
            implementation_priority=Priority(data['implementation_priority']) if isinstance(data['implementation_priority'], str) else data['implementation_priority'],
            estimated_timeline_weeks=data['estimated_timeline_weeks'],
            expected_visibility_increase=data['expected_visibility_increase'],
            analysis_date=datetime.fromisoformat(data['analysis_date']) if isinstance(data['analysis_date'], str) else data['analysis_date'],
            next_review_date=datetime.fromisoformat(data['next_review_date']) if isinstance(data['next_review_date'], str) else data['next_review_date'],
            strategy_version=data['strategy_version']
        )

    async def create_implementation_plan(self, strategy_id: str) -> StrategyImplementationPlan:
        """Create detailed implementation plan from strategy"""
        try:
            strategy_data = await self.mongo_store.find_one('geo_strategies', {'id': strategy_id})
            if not strategy_data:
                raise ValueError(f"Strategy {strategy_id} not found")
            
            strategy = self._dict_to_strategy(strategy_data)
            
            high_priority = [rec for rec in strategy.recommendations if rec.priority == Priority.HIGH]
            medium_priority = [rec for rec in strategy.recommendations if rec.priority == Priority.MEDIUM]
            low_priority = [rec for rec in strategy.recommendations if rec.priority == Priority.LOW]
            
            total_effort = sum(rec.effort_estimate for rec in strategy.recommendations)
            total_timeline = max(rec.timeline_weeks for rec in strategy.recommendations) if strategy.recommendations else 12
            
            plan = StrategyImplementationPlan(
                id=str(uuid.uuid4()),
                strategy_id=strategy_id,
                brand_id=strategy.brand_id,
                workspace_id=strategy.workspace_id,
                phase_1_recommendations=high_priority,
                phase_2_recommendations=medium_priority,
                phase_3_recommendations=low_priority,
                total_timeline_weeks=total_timeline,
                total_effort_hours=total_effort,
                estimated_budget=total_effort * 100,  # $100/hour estimate
                required_resources=[
                    "Content strategist",
                    "SEO specialist", 
                    "Data analyst",
                    "Marketing manager"
                ],
                success_metrics=[
                    "AI search mention increase",
                    "Brand visibility score improvement",
                    "Competitive positioning enhancement"
                ],
                milestone_dates=[
                    datetime.utcnow() + timedelta(weeks=4),
                    datetime.utcnow() + timedelta(weeks=8),
                    datetime.utcnow() + timedelta(weeks=12)
                ],
                progress_tracking={},
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            
            plan_repo = self.db.get_repository('strategy_implementation_plans', dict)
            await plan_repo.save(plan)
            
            return plan
            
        except Exception as e:
            logger.error(f"Error creating implementation plan: {str(e)}")
            raise

    async def get_strategies_by_workspace(self, workspace_id: str, brand_name: str) -> List[Dict[str, Any]]:
        """Get GEO strategies for a workspace and brand name using real database data"""
        try:
            strategy_repo = self.db.get_repository('geo_strategies')
            all_strategies = await strategy_repo.find_all()
            
            filtered_strategies = []
            for strategy in all_strategies:
                if hasattr(strategy, '__dict__'):
                    strategy_dict = strategy.__dict__
                else:
                    strategy_dict = strategy
                
                if (strategy_dict.get("workspace_id") == workspace_id or 
                    strategy_dict.get("brand_name", "").lower() == brand_name.lower() or
                    brand_name.lower() in strategy_dict.get("strategy_name", "").lower()):
                    filtered_strategies.append(strategy_dict)
            
            return sorted(filtered_strategies, key=lambda x: x.get("created_at", ""), reverse=True)[:10]
        except Exception as e:
            logger.error(f"Error getting GEO strategies by workspace: {e}")
            return []
