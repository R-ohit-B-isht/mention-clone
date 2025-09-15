from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional, Dict, Any
import logging

from app.domains.strategy.core.services.strategy_service import StrategyService
from app.domains.strategy.core.entities.strategy import StrategyRecommendation, StrategyPlaybook
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/strategy", tags=["strategy"])

async def get_strategy_service() -> StrategyService:
    ai_client_service = AIClientService()
    return StrategyService(ai_client_service)

@router.post("/content-suggestions", response_model=Dict[str, Any])
async def generate_content_suggestions(
    brand_name: str,
    industry: str,
    workspace_id: str
):
    """Generate AI-powered content suggestions for better brand visibility"""
    try:
        service = await get_strategy_service()
        recommendations = await service.generate_content_suggestions(brand_name, industry, workspace_id)
        
        return {
            "recommendations": [rec.dict() for rec in recommendations],
            "total": len(recommendations),
            "brand_name": brand_name,
            "industry": industry,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error generating content suggestions: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/competitor-analysis", response_model=Dict[str, Any])
async def analyze_competitor_patterns(
    brand_name: str,
    workspace_id: str
):
    """Analyze competitor success patterns and identify opportunities"""
    try:
        service = await get_strategy_service()
        recommendations = await service.analyze_competitor_patterns(brand_name, workspace_id)
        
        return {
            "recommendations": [rec.dict() for rec in recommendations],
            "total": len(recommendations),
            "brand_name": brand_name,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error analyzing competitor patterns: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/authority-improvements", response_model=Dict[str, Any])
async def generate_authority_improvements(
    brand_name: str,
    workspace_id: str
):
    """Generate recommendations for improving source authority and citations"""
    try:
        service = await get_strategy_service()
        recommendations = await service.generate_authority_improvements(brand_name, workspace_id)
        
        return {
            "recommendations": [rec.dict() for rec in recommendations],
            "total": len(recommendations),
            "brand_name": brand_name,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error generating authority improvements: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/playbook", response_model=Dict[str, Any])
async def create_strategy_playbook(
    brand_name: str,
    industry: str,
    workspace_id: str
):
    """Create comprehensive strategy playbook combining all recommendations"""
    try:
        service = await get_strategy_service()
        playbook = await service.create_strategy_playbook(brand_name, industry, workspace_id)
        
        return {
            "playbook": playbook.dict(),
            "total_recommendations": len(playbook.recommendations),
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error creating strategy playbook: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/recommendations", response_model=Dict[str, Any])
async def get_recommendations(
    workspace_id: str,
    brand_id: Optional[str] = None,
    category: Optional[str] = Query(None, description="Filter by category: content, competitor, authority, optimization"),
    status: Optional[str] = Query(None, description="Filter by status: pending, in_progress, completed, dismissed"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """Get strategy recommendations with filtering and pagination"""
    try:
        service = await get_strategy_service()
        recommendations = await service.get_recommendations(workspace_id, brand_id)
        
        if category:
            recommendations = [r for r in recommendations if r.category == category]
        if status:
            recommendations = [r for r in recommendations if r.status == status]
        
        total = len(recommendations)
        recommendations = recommendations[offset:offset + limit]
        
        return {
            "recommendations": [rec.dict() for rec in recommendations],
            "total": total,
            "limit": limit,
            "offset": offset,
            "filters": {
                "workspace_id": workspace_id,
                "brand_id": brand_id,
                "category": category,
                "status": status
            },
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting recommendations: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.put("/recommendations/{recommendation_id}/status", response_model=Dict[str, Any])
async def update_recommendation_status(
    recommendation_id: str,
    status: str,
    effectiveness_score: Optional[float] = None
):
    """Update recommendation status and effectiveness score"""
    try:
        valid_statuses = ["pending", "in_progress", "completed", "dismissed"]
        if status not in valid_statuses:
            raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
        
        if effectiveness_score is not None and (effectiveness_score < 0.0 or effectiveness_score > 1.0):
            raise HTTPException(status_code=400, detail="Effectiveness score must be between 0.0 and 1.0")
        
        service = await get_strategy_service()
        success = await service.update_recommendation_status(recommendation_id, status, effectiveness_score)
        
        if not success:
            raise HTTPException(status_code=404, detail="Recommendation not found")
        
        return {
            "recommendation_id": recommendation_id,
            "status": status,
            "effectiveness_score": effectiveness_score,
            "updated": True,
            "message": "Recommendation status updated successfully"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating recommendation status: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/playbooks", response_model=Dict[str, Any])
async def get_strategy_playbooks(
    workspace_id: str,
    brand_id: Optional[str] = None,
    industry: Optional[str] = None,
    limit: int = Query(20, ge=1, le=50),
    offset: int = Query(0, ge=0)
):
    """Get strategy playbooks with filtering and pagination"""
    try:
        service = await get_strategy_service()
        
        query = {"workspace_id": workspace_id}
        if brand_id:
            query["brand_id"] = brand_id
        if industry:
            query["industry"] = industry
        
        if brand_id:
            docs = await service.store.find_documents_by_field(service.playbook_collection, "brand_id", brand_id)
            docs = [doc for doc in docs if doc.get("workspace_id") == workspace_id]
            if industry:
                docs = [doc for doc in docs if doc.get("industry") == industry]
        else:
            docs = await service.store.find_documents_by_field(service.playbook_collection, "workspace_id", workspace_id)
            if industry:
                docs = [doc for doc in docs if doc.get("industry") == industry]
        
        total = len(docs)
        docs = docs[offset:offset + limit]
        
        playbooks = [StrategyPlaybook(**doc) for doc in docs]
        
        return {
            "playbooks": [pb.dict() for pb in playbooks],
            "total": total,
            "limit": limit,
            "offset": offset,
            "filters": {
                "workspace_id": workspace_id,
                "brand_id": brand_id,
                "industry": industry
            },
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting strategy playbooks: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/analytics", response_model=Dict[str, Any])
async def get_strategy_analytics(
    workspace_id: str,
    days: int = Query(30, ge=1, le=365, description="Number of days to analyze")
):
    """Get strategy implementation analytics and effectiveness metrics"""
    try:
        service = await get_strategy_service()
        
        recommendations = await service.get_recommendations(workspace_id)
        
        total_recommendations = len(recommendations)
        completed_recommendations = len([r for r in recommendations if r.status == "completed"])
        in_progress_recommendations = len([r for r in recommendations if r.status == "in_progress"])
        pending_recommendations = len([r for r in recommendations if r.status == "pending"])
        
        effectiveness_scores = [r.effectiveness_score for r in recommendations if r.effectiveness_score is not None]
        avg_effectiveness = sum(effectiveness_scores) / len(effectiveness_scores) if effectiveness_scores else 0.0
        
        category_breakdown = {}
        for rec in recommendations:
            category_breakdown[rec.category] = category_breakdown.get(rec.category, 0) + 1
        
        return {
            "analytics": {
                "total_recommendations": total_recommendations,
                "completed": completed_recommendations,
                "in_progress": in_progress_recommendations,
                "pending": pending_recommendations,
                "completion_rate": completed_recommendations / total_recommendations if total_recommendations > 0 else 0.0,
                "average_effectiveness": avg_effectiveness,
                "category_breakdown": category_breakdown
            },
            "workspace_id": workspace_id,
            "analysis_period_days": days,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting strategy analytics: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
