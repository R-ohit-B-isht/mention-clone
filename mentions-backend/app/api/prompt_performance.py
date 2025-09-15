from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
from ..domains.prompt_management.core.services.prompt_performance_service import (
    PromptPerformanceService, 
    PerformanceMetric,
    PromptPerformanceMetrics,
    CompetitivePerformanceComparison,
    PerformanceTrend
)
from ..domains.ai_monitoring.core.services.ai_client_service import AIClientService

router = APIRouter(prefix="/api/prompt-performance", tags=["prompt-performance"])

def get_prompt_performance_service() -> PromptPerformanceService:
    """Dependency to get PromptPerformanceService instance"""
    ai_client_service = AIClientService()
    return PromptPerformanceService(ai_client_service)

@router.get("/metrics/{prompt_id}")
async def get_prompt_performance_metrics(
    prompt_id: str,
    timeframe_days: int = Query(30, ge=1, le=365),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get comprehensive performance metrics for a prompt"""
    try:
        metrics = await service.calculate_prompt_performance(prompt_id, timeframe_days)
        
        return {
            "success": True,
            "data": {
                "prompt_id": metrics.prompt_id,
                "timeframe_days": metrics.timeframe_days,
                "total_executions": metrics.total_executions,
                "successful_executions": metrics.successful_executions,
                "failed_executions": metrics.failed_executions,
                "success_rate_percentage": round(metrics.success_rate_percentage, 2),
                "average_execution_time_ms": round(metrics.average_execution_time_ms, 0),
                "average_mentions_found": round(metrics.average_mentions_found, 2),
                "average_citations_found": round(metrics.average_citations_found, 2),
                "average_quality_score": round(metrics.average_quality_score, 3),
                "performance_score": round(metrics.performance_score, 1),
                "mention_frequency_trend": [round(x, 2) for x in metrics.mention_frequency_trend],
                "last_calculated_at": metrics.last_calculated_at.isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating performance metrics: {str(e)}")

@router.get("/mention-frequency/{prompt_id}")
async def get_mention_frequency_analysis(
    prompt_id: str,
    brand_name: str,
    timeframe_days: int = Query(30, ge=1, le=365),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get detailed mention frequency analysis for a prompt"""
    try:
        analysis = await service.analyze_mention_frequency(prompt_id, brand_name, timeframe_days)
        
        return {
            "success": True,
            "data": analysis
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing mention frequency: {str(e)}")

@router.get("/competitive-benchmarking/{prompt_id}")
async def get_competitive_benchmarking(
    prompt_id: str,
    brand_name: str,
    competitors: List[str] = Query(..., description="List of competitor names"),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get competitive performance benchmarking for a prompt"""
    try:
        comparison = await service.generate_competitive_benchmarking(prompt_id, brand_name, competitors)
        
        return {
            "success": True,
            "data": {
                "prompt_id": comparison.prompt_id,
                "brand_mentions": comparison.brand_mentions,
                "competitor_mentions": comparison.competitor_mentions,
                "market_share_percentage": comparison.market_share_percentage,
                "competitive_advantage_score": comparison.competitive_advantage_score,
                "trending_topics": comparison.trending_topics,
                "opportunity_keywords": comparison.opportunity_keywords
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating competitive benchmarking: {str(e)}")

@router.get("/trends/{prompt_id}")
async def get_performance_trends(
    prompt_id: str,
    timeframe_days: int = Query(90, ge=7, le=365),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get performance trends over time for a prompt"""
    try:
        trends = await service.calculate_performance_trends(prompt_id, timeframe_days)
        
        trend_data = []
        for trend in trends:
            trend_data.append({
                "date": trend.date.isoformat(),
                "executions_count": trend.executions_count,
                "mentions_found": trend.mentions_found,
                "quality_score": round(trend.quality_score, 3),
                "execution_time_ms": round(trend.execution_time_ms, 0),
                "success_rate": round(trend.success_rate, 3)
            })
        
        return {
            "success": True,
            "data": {
                "prompt_id": prompt_id,
                "timeframe_days": timeframe_days,
                "trends": trend_data
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating performance trends: {str(e)}")

@router.get("/top-performers/{workspace_id}")
async def get_top_performing_prompts(
    workspace_id: str,
    limit: int = Query(10, ge=1, le=50),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get the top performing prompts in a workspace"""
    try:
        top_prompts = await service.identify_best_performing_prompts(workspace_id, limit)
        
        return {
            "success": True,
            "data": {
                "workspace_id": workspace_id,
                "top_prompts": top_prompts
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error identifying top performing prompts: {str(e)}")

@router.get("/insights/{prompt_id}")
async def get_performance_insights(
    prompt_id: str,
    timeframe_days: int = Query(30, ge=1, le=365),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get AI-powered performance insights for a prompt"""
    try:
        metrics = await service.calculate_prompt_performance(prompt_id, timeframe_days)
        
        insights = await service.generate_performance_insights(prompt_id, metrics)
        
        return {
            "success": True,
            "data": {
                "prompt_id": prompt_id,
                "performance_score": round(metrics.performance_score, 1),
                "insights": insights,
                "generated_at": datetime.utcnow().isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating performance insights: {str(e)}")

@router.get("/recommendations/{prompt_id}")
async def get_optimization_recommendations(
    prompt_id: str,
    brand_name: str,
    competitors: List[str] = Query(..., description="List of competitor names"),
    timeframe_days: int = Query(30, ge=1, le=365),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get optimization recommendations for a prompt"""
    try:
        metrics = await service.calculate_prompt_performance(prompt_id, timeframe_days)
        competitive_data = await service.generate_competitive_benchmarking(prompt_id, brand_name, competitors)
        
        recommendations = await service.generate_optimization_recommendations(prompt_id, metrics, competitive_data)
        
        return {
            "success": True,
            "data": {
                "prompt_id": prompt_id,
                "current_performance_score": round(metrics.performance_score, 1),
                "market_share_percentage": competitive_data.market_share_percentage,
                "recommendations": recommendations,
                "generated_at": datetime.utcnow().isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating optimization recommendations: {str(e)}")

@router.post("/calculate/{prompt_id}")
async def trigger_performance_calculation(
    prompt_id: str,
    timeframe_days: int = Query(30, ge=1, le=365),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Trigger a new performance calculation for a prompt"""
    try:
        metrics = await service.calculate_prompt_performance(prompt_id, timeframe_days)
        
        return {
            "success": True,
            "message": "Performance calculation completed",
            "data": {
                "prompt_id": metrics.prompt_id,
                "performance_score": round(metrics.performance_score, 1),
                "total_executions": metrics.total_executions,
                "success_rate": round(metrics.success_rate_percentage, 2),
                "calculated_at": metrics.last_calculated_at.isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error triggering performance calculation: {str(e)}")

@router.get("/dashboard/{workspace_id}")
async def get_performance_dashboard(
    workspace_id: str,
    timeframe_days: int = Query(30, ge=1, le=365),
    service: PromptPerformanceService = Depends(get_prompt_performance_service)
) -> Dict[str, Any]:
    """Get comprehensive performance dashboard data for a workspace"""
    try:
        top_prompts = await service.identify_best_performing_prompts(workspace_id, 5)
        
        total_executions = sum(prompt["total_executions"] for prompt in top_prompts)
        avg_success_rate = sum(prompt["success_rate"] for prompt in top_prompts) / len(top_prompts) if top_prompts else 0
        avg_performance_score = sum(prompt["performance_score"] for prompt in top_prompts) / len(top_prompts) if top_prompts else 0
        
        return {
            "success": True,
            "data": {
                "workspace_id": workspace_id,
                "timeframe_days": timeframe_days,
                "summary": {
                    "total_prompts": len(top_prompts),
                    "total_executions": total_executions,
                    "average_success_rate": round(avg_success_rate * 100, 1),
                    "average_performance_score": round(avg_performance_score, 1)
                },
                "top_performing_prompts": top_prompts,
                "generated_at": datetime.utcnow().isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating performance dashboard: {str(e)}")
