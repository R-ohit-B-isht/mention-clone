from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, List, Optional
from datetime import datetime
from ..domains.content_gap_analysis.core.services.content_gap_service import ContentGapService
from ..domains.content_gap_analysis.core.entities.content_gap import ContentGap, ContentGapAnalysis, GapType, Priority
from ..domains.ai_monitoring.core.services.ai_client_service import AIClientService
from ..domains.brand_management.core.services.brand_service import BrandService
from ..domains.competitive_analysis.core.services.competitive_analysis_service import CompetitiveAnalysisService

router = APIRouter(prefix="/api/content-gap-analysis", tags=["content-gap-analysis"])

def get_content_gap_service() -> ContentGapService:
    """Dependency to get ContentGapService instance"""
    ai_client_service = AIClientService()
    brand_service = BrandService()
    competitive_service = CompetitiveAnalysisService(ai_client_service)
    return ContentGapService(ai_client_service, brand_service, competitive_service)

@router.get("/metrics/{brand_id}")
async def get_content_gap_metrics(
    brand_id: str,
    workspace_id: str,
    service: ContentGapService = Depends(get_content_gap_service)
) -> Dict:
    """Get content gap metrics for a brand (alias for analyze endpoint)"""
    return await get_content_gap_analysis(brand_id, workspace_id, service)

@router.get("/analyze/{brand_id}")
async def get_content_gap_analysis(
    brand_id: str,
    workspace_id: str,
    service: ContentGapService = Depends(get_content_gap_service)
) -> Dict:
    """Get existing content gap analysis for a brand"""
    try:
        analysis = await service.get_content_gap_analysis(brand_id, workspace_id)
        
        if not analysis:
            return {
                "success": False,
                "message": "No content gap analysis found. Please run analysis first.",
                "data": None
            }
        
        return {
            "success": True,
            "data": {
                "id": analysis.id,
                "brand_id": analysis.brand_id,
                "workspace_id": analysis.workspace_id,
                "analysis_date": analysis.analysis_date.isoformat(),
                "total_gaps_identified": analysis.total_gaps_identified,
                "high_priority_gaps": analysis.high_priority_gaps,
                "medium_priority_gaps": analysis.medium_priority_gaps,
                "low_priority_gaps": analysis.low_priority_gaps,
                "gaps": [
                    {
                        "id": gap.id,
                        "gap_type": gap.gap_type.value,
                        "title": gap.title,
                        "description": gap.description,
                        "priority": gap.priority.value,
                        "impact_score": round(gap.impact_score, 2),
                        "effort_estimate": gap.effort_estimate,
                        "competitor_advantage": gap.competitor_advantage,
                        "missing_topics": gap.missing_topics,
                        "recommended_actions": gap.recommended_actions,
                        "potential_roi": round(gap.potential_roi, 2),
                        "confidence_score": round(gap.confidence_score, 2),
                        "identified_at": gap.identified_at.isoformat(),
                        "status": gap.status
                    }
                    for gap in analysis.gaps
                ],
                "market_coverage_score": round(analysis.market_coverage_score, 2),
                "competitor_comparison": analysis.competitor_comparison,
                "recommended_content_themes": analysis.recommended_content_themes,
                "quick_wins": [
                    {
                        "id": gap.id,
                        "title": gap.title,
                        "impact_score": round(gap.impact_score, 2),
                        "effort_estimate": gap.effort_estimate,
                        "potential_roi": round(gap.potential_roi, 2)
                    }
                    for gap in analysis.quick_wins
                ],
                "long_term_opportunities": [
                    {
                        "id": gap.id,
                        "title": gap.title,
                        "impact_score": round(gap.impact_score, 2),
                        "effort_estimate": gap.effort_estimate,
                        "potential_roi": round(gap.potential_roi, 2)
                    }
                    for gap in analysis.long_term_opportunities
                ],
                "overall_content_health": round(analysis.overall_content_health, 2),
                "next_analysis_date": analysis.next_analysis_date.isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing content gaps: {str(e)}")

@router.get("/gaps/{brand_id}")
async def get_content_gaps(
    brand_id: str,
    workspace_id: str,
    gap_type: Optional[str] = None,
    priority: Optional[str] = None,
    service: ContentGapService = Depends(get_content_gap_service)
) -> Dict:
    """Get content gaps with optional filtering"""
    try:
        analysis = await service.analyze_content_gaps(brand_id, workspace_id)
        
        gaps = analysis.gaps
        
        if gap_type:
            try:
                gap_type_enum = GapType(gap_type.lower())
                gaps = [gap for gap in gaps if gap.gap_type == gap_type_enum]
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid gap type: {gap_type}")
        
        if priority:
            try:
                priority_enum = Priority(priority.lower())
                gaps = [gap for gap in gaps if gap.priority == priority_enum]
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid priority: {priority}")
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_gaps": len(gaps),
                "gaps": [
                    {
                        "id": gap.id,
                        "gap_type": gap.gap_type.value,
                        "title": gap.title,
                        "description": gap.description,
                        "priority": gap.priority.value,
                        "impact_score": round(gap.impact_score, 2),
                        "effort_estimate": gap.effort_estimate,
                        "recommended_actions": gap.recommended_actions,
                        "potential_roi": round(gap.potential_roi, 2),
                        "confidence_score": round(gap.confidence_score, 2),
                        "status": gap.status
                    }
                    for gap in gaps
                ]
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting content gaps: {str(e)}")

@router.get("/quick-wins/{brand_id}")
async def get_quick_wins(
    brand_id: str,
    workspace_id: str,
    service: ContentGapService = Depends(get_content_gap_service)
) -> Dict:
    """Get quick win opportunities for content improvement"""
    try:
        analysis = await service.analyze_content_gaps(brand_id, workspace_id)
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_quick_wins": len(analysis.quick_wins),
                "quick_wins": [
                    {
                        "id": gap.id,
                        "title": gap.title,
                        "description": gap.description,
                        "gap_type": gap.gap_type.value,
                        "impact_score": round(gap.impact_score, 2),
                        "effort_estimate": gap.effort_estimate,
                        "potential_roi": round(gap.potential_roi, 2),
                        "recommended_actions": gap.recommended_actions,
                        "missing_topics": gap.missing_topics
                    }
                    for gap in analysis.quick_wins
                ],
                "estimated_total_effort": sum(gap.effort_estimate for gap in analysis.quick_wins),
                "potential_total_impact": sum(gap.impact_score for gap in analysis.quick_wins)
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting quick wins: {str(e)}")

@router.get("/opportunities/{brand_id}")
async def get_long_term_opportunities(
    brand_id: str,
    workspace_id: str,
    service: ContentGapService = Depends(get_content_gap_service)
) -> Dict:
    """Get long-term content opportunities"""
    try:
        analysis = await service.analyze_content_gaps(brand_id, workspace_id)
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_opportunities": len(analysis.long_term_opportunities),
                "opportunities": [
                    {
                        "id": gap.id,
                        "title": gap.title,
                        "description": gap.description,
                        "gap_type": gap.gap_type.value,
                        "impact_score": round(gap.impact_score, 2),
                        "effort_estimate": gap.effort_estimate,
                        "potential_roi": round(gap.potential_roi, 2),
                        "recommended_actions": gap.recommended_actions,
                        "missing_topics": gap.missing_topics
                    }
                    for gap in analysis.long_term_opportunities
                ],
                "estimated_total_effort": sum(gap.effort_estimate for gap in analysis.long_term_opportunities),
                "potential_total_impact": sum(gap.impact_score for gap in analysis.long_term_opportunities)
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting long-term opportunities: {str(e)}")

@router.post("/analyze/{brand_id}")
async def trigger_content_gap_analysis(
    brand_id: str,
    workspace_id: str,
    force_refresh: bool = False,
    service: ContentGapService = Depends(get_content_gap_service)
) -> Dict:
    """Trigger content gap analysis for a brand"""
    try:
        analysis = await service.analyze_content_gaps(brand_id, workspace_id, force_refresh=force_refresh)
        
        return {
            "success": True,
            "message": "Content gap analysis completed",
            "data": {
                "id": analysis.id,
                "brand_id": analysis.brand_id,
                "total_gaps_identified": analysis.total_gaps_identified,
                "high_priority_gaps": analysis.high_priority_gaps,
                "market_coverage_score": round(analysis.market_coverage_score, 2),
                "overall_content_health": round(analysis.overall_content_health, 2)
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error triggering content gap analysis: {str(e)}")

@router.get("/themes/{brand_id}")
async def get_content_themes(
    brand_id: str,
    workspace_id: str,
    service: ContentGapService = Depends(get_content_gap_service)
) -> Dict:
    """Get recommended content themes based on gap analysis"""
    try:
        analysis = await service.analyze_content_gaps(brand_id, workspace_id)
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "recommended_themes": analysis.recommended_content_themes,
                "market_coverage_score": round(analysis.market_coverage_score, 2),
                "overall_content_health": round(analysis.overall_content_health, 2),
                "competitor_comparison": analysis.competitor_comparison
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting content themes: {str(e)}")
