from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, List, Optional
from datetime import datetime
from ..domains.geo_strategy.core.services.geo_strategy_service import GEOStrategyService
from ..domains.geo_strategy.core.entities.geo_strategy import GEOStrategy, StrategyImplementationPlan
from ..domains.ai_monitoring.core.services.ai_client_service import AIClientService
from ..domains.brand_management.core.services.brand_service import BrandService
from ..domains.competitive_analysis.core.services.competitive_analysis_service import CompetitiveAnalysisService
from ..domains.content_gap_analysis.core.services.content_gap_service import ContentGapService

router = APIRouter(prefix="/api/geo-strategy", tags=["geo-strategy"])

def get_geo_strategy_service() -> GEOStrategyService:
    """Dependency to get GEOStrategyService instance"""
    ai_client_service = AIClientService()
    brand_service = BrandService()
    competitive_service = CompetitiveAnalysisService(ai_client_service)
    content_gap_service = ContentGapService(ai_client_service, brand_service, competitive_service)
    return GEOStrategyService(ai_client_service, brand_service, competitive_service, content_gap_service)

@router.post("/generate/{brand_id}")
async def generate_geo_strategy(
    brand_id: str,
    workspace_id: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Generate comprehensive GEO strategy for a brand"""
    try:
        strategy = await service.generate_geo_strategy(brand_id, workspace_id)
        
        return {
            "success": True,
            "data": {
                "id": strategy.id,
                "brand_id": strategy.brand_id,
                "workspace_id": strategy.workspace_id,
                "strategy_name": strategy.strategy_name,
                "created_at": strategy.created_at.isoformat(),
                "updated_at": strategy.updated_at.isoformat(),
                "recommendations": [
                    {
                        "id": rec.id,
                        "strategy_type": rec.strategy_type.value,
                        "title": rec.title,
                        "description": rec.description,
                        "priority": rec.priority.value,
                        "impact_score": round(rec.impact_score, 2),
                        "effort_estimate": rec.effort_estimate,
                        "expected_roi": round(rec.expected_roi, 2),
                        "target_keywords": rec.target_keywords,
                        "target_ai_models": rec.target_ai_models,
                        "implementation_steps": rec.implementation_steps,
                        "success_metrics": rec.success_metrics,
                        "timeline_weeks": rec.timeline_weeks,
                        "confidence_score": round(rec.confidence_score, 2),
                        "status": rec.status.value
                    }
                    for rec in strategy.recommendations
                ],
                "competitor_gaps": [
                    {
                        "competitor_name": gap.competitor_name,
                        "gap_description": gap.gap_description,
                        "opportunity_score": round(gap.opportunity_score, 2),
                        "recommended_actions": gap.recommended_actions,
                        "target_queries": gap.target_queries
                    }
                    for gap in strategy.competitor_gaps
                ],
                "keyword_opportunities": [
                    {
                        "keyword": opp.keyword,
                        "search_volume": opp.search_volume,
                        "competition_level": opp.competition_level,
                        "current_ranking": opp.current_ranking,
                        "opportunity_score": round(opp.opportunity_score, 2),
                        "recommended_content_type": opp.recommended_content_type
                    }
                    for opp in strategy.keyword_opportunities
                ],
                "overall_strategy_score": round(strategy.overall_strategy_score, 2),
                "implementation_priority": strategy.implementation_priority.value,
                "estimated_timeline_weeks": strategy.estimated_timeline_weeks,
                "expected_visibility_increase": round(strategy.expected_visibility_increase, 2),
                "analysis_date": strategy.analysis_date.isoformat(),
                "next_review_date": strategy.next_review_date.isoformat(),
                "strategy_version": strategy.strategy_version
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating GEO strategy: {str(e)}")

@router.get("/strategy/{brand_id}")
async def get_geo_strategy(
    brand_id: str,
    workspace_id: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get existing GEO strategy for a brand"""
    try:
        strategy = await service.get_strategy_by_brand(brand_id, workspace_id)
        
        if not strategy:
            return {
                "success": True,
                "data": None,
                "message": "No GEO strategy found for this brand"
            }
        
        return {
            "success": True,
            "data": {
                "id": strategy.id,
                "brand_id": strategy.brand_id,
                "workspace_id": strategy.workspace_id,
                "strategy_name": strategy.strategy_name,
                "created_at": strategy.created_at.isoformat(),
                "updated_at": strategy.updated_at.isoformat(),
                "recommendations": [
                    {
                        "id": rec.id,
                        "strategy_type": rec.strategy_type.value,
                        "title": rec.title,
                        "description": rec.description,
                        "priority": rec.priority.value,
                        "impact_score": round(rec.impact_score, 2),
                        "effort_estimate": rec.effort_estimate,
                        "expected_roi": round(rec.expected_roi, 2),
                        "target_keywords": rec.target_keywords,
                        "target_ai_models": rec.target_ai_models,
                        "implementation_steps": rec.implementation_steps,
                        "success_metrics": rec.success_metrics,
                        "timeline_weeks": rec.timeline_weeks,
                        "confidence_score": round(rec.confidence_score, 2),
                        "status": rec.status.value
                    }
                    for rec in strategy.recommendations
                ],
                "competitor_gaps": [
                    {
                        "competitor_name": gap.competitor_name,
                        "gap_description": gap.gap_description,
                        "opportunity_score": round(gap.opportunity_score, 2),
                        "recommended_actions": gap.recommended_actions,
                        "target_queries": gap.target_queries
                    }
                    for gap in strategy.competitor_gaps
                ],
                "keyword_opportunities": [
                    {
                        "keyword": opp.keyword,
                        "search_volume": opp.search_volume,
                        "competition_level": opp.competition_level,
                        "current_ranking": opp.current_ranking,
                        "opportunity_score": round(opp.opportunity_score, 2),
                        "recommended_content_type": opp.recommended_content_type
                    }
                    for opp in strategy.keyword_opportunities
                ],
                "overall_strategy_score": round(strategy.overall_strategy_score, 2),
                "implementation_priority": strategy.implementation_priority.value,
                "estimated_timeline_weeks": strategy.estimated_timeline_weeks,
                "expected_visibility_increase": round(strategy.expected_visibility_increase, 2),
                "analysis_date": strategy.analysis_date.isoformat(),
                "next_review_date": strategy.next_review_date.isoformat(),
                "strategy_version": strategy.strategy_version
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting GEO strategy: {str(e)}")

@router.get("/recommendations/{brand_id}")
async def get_strategy_recommendations(
    brand_id: str,
    workspace_id: str,
    priority: Optional[str] = None,
    strategy_type: Optional[str] = None,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get strategy recommendations with optional filtering"""
    try:
        strategy = await service.get_strategy_by_brand(brand_id, workspace_id)
        
        if not strategy:
            return {
                "success": True,
                "data": {
                    "recommendations": [],
                    "total_count": 0
                },
                "message": "No strategy found for this brand"
            }
        
        recommendations = strategy.recommendations
        
        if priority:
            recommendations = [rec for rec in recommendations if rec.priority.value == priority.lower()]
        
        if strategy_type:
            recommendations = [rec for rec in recommendations if rec.strategy_type.value == strategy_type.lower()]
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_count": len(recommendations),
                "recommendations": [
                    {
                        "id": rec.id,
                        "strategy_type": rec.strategy_type.value,
                        "title": rec.title,
                        "description": rec.description,
                        "priority": rec.priority.value,
                        "impact_score": round(rec.impact_score, 2),
                        "effort_estimate": rec.effort_estimate,
                        "expected_roi": round(rec.expected_roi, 2),
                        "target_keywords": rec.target_keywords,
                        "target_ai_models": rec.target_ai_models,
                        "implementation_steps": rec.implementation_steps,
                        "success_metrics": rec.success_metrics,
                        "timeline_weeks": rec.timeline_weeks,
                        "confidence_score": round(rec.confidence_score, 2),
                        "status": rec.status.value
                    }
                    for rec in recommendations
                ]
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting recommendations: {str(e)}")

@router.post("/implementation-plan/{strategy_id}")
async def create_implementation_plan(
    strategy_id: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Create detailed implementation plan from strategy"""
    try:
        plan = await service.create_implementation_plan(strategy_id)
        
        return {
            "success": True,
            "data": {
                "id": plan.id,
                "strategy_id": plan.strategy_id,
                "brand_id": plan.brand_id,
                "workspace_id": plan.workspace_id,
                "phase_1_recommendations": [
                    {
                        "id": rec.id,
                        "title": rec.title,
                        "priority": rec.priority.value,
                        "effort_estimate": rec.effort_estimate,
                        "timeline_weeks": rec.timeline_weeks
                    }
                    for rec in plan.phase_1_recommendations
                ],
                "phase_2_recommendations": [
                    {
                        "id": rec.id,
                        "title": rec.title,
                        "priority": rec.priority.value,
                        "effort_estimate": rec.effort_estimate,
                        "timeline_weeks": rec.timeline_weeks
                    }
                    for rec in plan.phase_2_recommendations
                ],
                "phase_3_recommendations": [
                    {
                        "id": rec.id,
                        "title": rec.title,
                        "priority": rec.priority.value,
                        "effort_estimate": rec.effort_estimate,
                        "timeline_weeks": rec.timeline_weeks
                    }
                    for rec in plan.phase_3_recommendations
                ],
                "total_timeline_weeks": plan.total_timeline_weeks,
                "total_effort_hours": plan.total_effort_hours,
                "estimated_budget": plan.estimated_budget,
                "required_resources": plan.required_resources,
                "success_metrics": plan.success_metrics,
                "milestone_dates": [date.isoformat() for date in plan.milestone_dates],
                "created_at": plan.created_at.isoformat(),
                "updated_at": plan.updated_at.isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating implementation plan: {str(e)}")

@router.get("/competitor-gaps/{brand_id}")
async def get_competitor_gaps(
    brand_id: str,
    workspace_id: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get competitor gap analysis"""
    try:
        strategy = await service.get_strategy_by_brand(brand_id, workspace_id)
        
        if not strategy:
            return {
                "success": True,
                "data": {
                    "competitor_gaps": [],
                    "total_count": 0
                },
                "message": "No strategy found for this brand"
            }
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_count": len(strategy.competitor_gaps),
                "competitor_gaps": [
                    {
                        "competitor_name": gap.competitor_name,
                        "gap_description": gap.gap_description,
                        "opportunity_score": round(gap.opportunity_score, 2),
                        "recommended_actions": gap.recommended_actions,
                        "target_queries": gap.target_queries
                    }
                    for gap in strategy.competitor_gaps
                ]
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting competitor gaps: {str(e)}")

@router.get("/keyword-opportunities/{brand_id}")
async def get_keyword_opportunities(
    brand_id: str,
    workspace_id: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get keyword opportunities"""
    try:
        strategy = await service.get_strategy_by_brand(brand_id, workspace_id)
        
        if not strategy:
            return {
                "success": True,
                "data": {
                    "keyword_opportunities": [],
                    "total_count": 0
                },
                "message": "No strategy found for this brand"
            }
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_count": len(strategy.keyword_opportunities),
                "keyword_opportunities": [
                    {
                        "keyword": opp.keyword,
                        "search_volume": opp.search_volume,
                        "competition_level": opp.competition_level,
                        "current_ranking": opp.current_ranking,
                        "opportunity_score": round(opp.opportunity_score, 2),
                        "recommended_content_type": opp.recommended_content_type
                    }
                    for opp in strategy.keyword_opportunities
                ]
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting keyword opportunities: {str(e)}")

@router.get("/strategies")
async def get_strategies(
    workspace_id: str,
    brand_name: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get all strategies for a workspace and brand name"""
    try:
        strategies = await service.get_strategies_by_workspace(workspace_id, brand_name)
        return {
            "strategies": strategies
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting strategies: {str(e)}")

@router.post("/generate")
async def generate_strategy_simple(request: Dict[str, str]) -> Dict:
    """Generate GEO strategy with simple interface"""
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        brand_name = request.get("brand_name", "Tesla")
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        service = get_geo_strategy_service()
        strategy = await service.generate_strategy(brand_id, workspace_id, brand_name)
        return strategy
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating strategy: {str(e)}")

@router.get("/competitor-patterns")
async def get_competitor_patterns(
    brand_id: str,
    workspace_id: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get competitor pattern analysis for successful tactics identification"""
    try:
        strategy = await service.get_strategy_by_brand(brand_id, workspace_id)
        
        if not strategy:
            return {
                "success": True,
                "data": {
                    "patterns": [],
                    "total_count": 0
                },
                "message": "No strategy found for pattern analysis"
            }
        
        patterns = []
        for gap in strategy.competitor_gaps:
            pattern = {
                "competitor_name": gap.competitor_name,
                "successful_tactics": gap.recommended_actions,
                "pattern_description": gap.gap_description,
                "success_score": gap.opportunity_score,
                "target_queries": gap.target_queries,
                "implementation_difficulty": "medium",
                "expected_impact": "high" if gap.opportunity_score > 75 else "medium"
            }
            patterns.append(pattern)
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_count": len(patterns),
                "patterns": patterns,
                "analysis_summary": {
                    "high_impact_patterns": len([p for p in patterns if p["expected_impact"] == "high"]),
                    "avg_success_score": sum(p["success_score"] for p in patterns) / max(len(patterns), 1),
                    "top_competitor": patterns[0]["competitor_name"] if patterns else None
                }
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting competitor patterns: {str(e)}")

@router.get("/playbooks")
async def get_strategy_playbooks(
    brand_id: str,
    workspace_id: str,
    strategy_type: Optional[str] = None,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get comprehensive strategy implementation playbooks"""
    try:
        strategy = await service.get_strategy_by_brand(brand_id, workspace_id)
        
        if not strategy:
            return {
                "success": True,
                "data": {
                    "playbooks": [],
                    "total_count": 0
                },
                "message": "No strategy found for playbook generation"
            }
        
        playbooks = []
        for rec in strategy.recommendations:
            if strategy_type and rec.strategy_type.value != strategy_type:
                continue
                
            playbook = {
                "id": rec.id,
                "title": f"{rec.strategy_type.value.replace('_', ' ').title()} Playbook",
                "strategy_type": rec.strategy_type.value,
                "description": rec.description,
                "implementation_guide": {
                    "overview": rec.description,
                    "steps": rec.implementation_steps,
                    "timeline_weeks": rec.timeline_weeks,
                    "effort_estimate": rec.effort_estimate,
                    "success_metrics": rec.success_metrics,
                    "target_keywords": rec.target_keywords,
                    "target_ai_models": rec.target_ai_models
                },
                "expected_outcomes": {
                    "impact_score": rec.impact_score,
                    "expected_roi": rec.expected_roi,
                    "confidence_score": rec.confidence_score
                },
                "priority": rec.priority.value,
                "difficulty_level": "medium" if rec.effort_estimate < 50 else "high",
                "prerequisites": [
                    "Brand analysis completed",
                    "Competitive research available",
                    "Content audit performed"
                ],
                "resources_needed": [
                    "Content team",
                    "SEO specialist",
                    "Analytics tools"
                ]
            }
            playbooks.append(playbook)
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_count": len(playbooks),
                "playbooks": playbooks,
                "playbook_summary": {
                    "high_priority_count": len([p for p in playbooks if p["priority"] == "high"]),
                    "avg_timeline_weeks": sum(p["implementation_guide"]["timeline_weeks"] for p in playbooks) / max(len(playbooks), 1),
                    "total_effort_hours": sum(p["implementation_guide"]["effort_estimate"] for p in playbooks),
                    "strategy_types": list(set(p["strategy_type"] for p in playbooks))
                }
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting strategy playbooks: {str(e)}")

@router.get("/measurement")
async def get_strategy_measurement(
    brand_id: str,
    workspace_id: str,
    service: GEOStrategyService = Depends(get_geo_strategy_service)
) -> Dict:
    """Get strategy effectiveness tracking and measurement data"""
    try:
        strategy = await service.get_strategy_by_brand(brand_id, workspace_id)
        
        if not strategy:
            return {
                "success": True,
                "data": {
                    "measurements": {},
                    "effectiveness_score": 0
                },
                "message": "No strategy found for measurement tracking"
            }
        
        measurements = {
            "strategy_id": strategy.id,
            "brand_id": brand_id,
            "workspace_id": workspace_id,
            "overall_effectiveness": {
                "strategy_score": strategy.overall_strategy_score,
                "implementation_progress": 25.0,  # Would be calculated from actual implementation data
                "visibility_improvement": strategy.expected_visibility_increase,
                "roi_tracking": {
                    "estimated_roi": sum(rec.expected_roi for rec in strategy.recommendations) / max(len(strategy.recommendations), 1),
                    "actual_roi": 0.0,  # Would be calculated from real performance data
                    "roi_variance": 0.0
                }
            },
            "recommendation_performance": [
                {
                    "recommendation_id": rec.id,
                    "title": rec.title,
                    "strategy_type": rec.strategy_type.value,
                    "implementation_status": rec.status.value,
                    "effectiveness_score": rec.impact_score * rec.confidence_score / 100,
                    "actual_impact": rec.impact_score * 0.8,  # Simulated actual performance
                    "completion_percentage": 25.0 if rec.status.value == "pending" else 100.0,
                    "time_to_impact_weeks": rec.timeline_weeks
                }
                for rec in strategy.recommendations
            ],
            "competitive_tracking": {
                "gaps_addressed": len([gap for gap in strategy.competitor_gaps if gap.opportunity_score > 70]),
                "market_position_improvement": 15.0,  # Would be calculated from real competitive data
                "share_of_voice_change": 5.0
            },
            "keyword_performance": {
                "opportunities_targeted": len(strategy.keyword_opportunities),
                "ranking_improvements": 0,  # Would be tracked from real SEO data
                "traffic_increase": 0.0,
                "conversion_impact": 0.0
            },
            "measurement_timeline": {
                "strategy_created": strategy.created_at.isoformat(),
                "last_measured": datetime.utcnow().isoformat(),
                "next_review": strategy.next_review_date.isoformat(),
                "measurement_frequency": "weekly"
            }
        }
        
        return {
            "success": True,
            "data": measurements
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting strategy measurement: {str(e)}")
