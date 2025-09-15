from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, List, Optional, Any
import logging
from datetime import datetime

from app.domains.performance_correlation.core.services.performance_correlation_service import PerformanceCorrelationService
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.domains.brand_management.core.services.brand_service import BrandService

router = APIRouter(prefix="/api/performance", tags=["performance"])
logger = logging.getLogger(__name__)

async def get_performance_service() -> PerformanceCorrelationService:
    """Get performance correlation service instance"""
    ai_client = AIClientService()
    brand_service = BrandService()
    return PerformanceCorrelationService(ai_client, brand_service)

@router.post("/content-impact")
async def analyze_content_impact(
    request: Dict[str, Any],
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Analyze the impact of content changes on brand mentions and visibility"""
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        change_description = request.get("change_description", "Content optimization")
        before_data = request.get("before_data", {})
        after_data = request.get("after_data", {})
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        if not before_data:
            before_data = {
                "mentions": 32,
                "visibility_score": 58,
                "sentiment_score": 0.52,
                "citations": 8
            }
        
        if not after_data:
            after_data = {
                "mentions": 45,
                "visibility_score": 72,
                "sentiment_score": 0.65,
                "citations": 12
            }
        
        impact = await service.analyze_content_change_impact(
            brand_id, workspace_id, change_description, before_data, after_data
        )
        
        return {
            "success": True,
            "data": {
                "impact_id": impact.id,
                "change_description": impact.change_description,
                "impact_score": impact.impact_score,
                "confidence_level": impact.confidence_level,
                "correlation_strength": impact.correlation_strength,
                "statistical_significance": impact.statistical_significance,
                "before_metrics": impact.before_metrics,
                "after_metrics": impact.after_metrics,
                "improvement_summary": {
                    "mention_increase": impact.after_metrics["mention_count"] - impact.before_metrics["mention_count"],
                    "visibility_improvement": impact.after_metrics["visibility_score"] - impact.before_metrics["visibility_score"],
                    "sentiment_improvement": impact.after_metrics["sentiment_score"] - impact.before_metrics["sentiment_score"],
                    "citation_increase": impact.after_metrics["citation_count"] - impact.before_metrics["citation_count"]
                },
                "created_at": impact.created_at.isoformat()
            }
        }
        
    except Exception as e:
        logger.error(f"Error analyzing content impact: {e}")
        raise HTTPException(status_code=500, detail=f"Error analyzing content impact: {str(e)}")

@router.get("/content-impact")
async def get_content_impacts(
    brand_id: str,
    workspace_id: str,
    limit: int = 10,
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Get content impact analysis history"""
    try:
        all_impacts = await service.content_impact_repo.find_all()
        impacts_data = [i for i in all_impacts if i.get("brand_id") == brand_id and i.get("workspace_id") == workspace_id]
        
        sorted_impacts = sorted(impacts_data, key=lambda x: x.get("created_at", ""), reverse=True)[:limit]
        
        impacts = []
        for data in sorted_impacts:
            impacts.append({
                "impact_id": data.get("id"),
                "change_description": data.get("change_description"),
                "impact_score": data.get("impact_score", 0),
                "confidence_level": data.get("confidence_level", 0),
                "correlation_strength": data.get("correlation_strength", 0),
                "statistical_significance": data.get("statistical_significance", 0),
                "before_metrics": data.get("before_metrics", {}),
                "after_metrics": data.get("after_metrics", {}),
                "created_at": data.get("created_at")
            })
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_impacts": len(impacts),
                "impacts": impacts,
                "summary": {
                    "avg_impact_score": sum(i["impact_score"] for i in impacts) / max(len(impacts), 1),
                    "avg_confidence": sum(i["confidence_level"] for i in impacts) / max(len(impacts), 1),
                    "high_impact_changes": len([i for i in impacts if i["impact_score"] > 20])
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting content impacts: {e}")
        raise HTTPException(status_code=500, detail=f"Error getting content impacts: {str(e)}")

@router.post("/tactic-effectiveness")
async def measure_tactic_effectiveness(
    request: Dict[str, Any],
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Measure the effectiveness of optimization tactics"""
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        tactic_name = request.get("tactic_name", "Content Optimization")
        tactic_type = request.get("tactic_type", "content_optimization")
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        effectiveness = await service.measure_tactic_effectiveness(
            brand_id, workspace_id, tactic_name, tactic_type
        )
        
        return {
            "success": True,
            "data": {
                "effectiveness_id": effectiveness.id,
                "tactic_name": effectiveness.tactic_name,
                "tactic_type": effectiveness.tactic_type,
                "success_rate": effectiveness.success_rate,
                "effectiveness_level": effectiveness.effectiveness_level.value,
                "impact_metrics": effectiveness.impact_metrics,
                "cost_benefit_ratio": effectiveness.cost_benefit_ratio,
                "recommendation_score": effectiveness.recommendation_score,
                "implementation_date": effectiveness.implementation_date.isoformat(),
                "recommendations": {
                    "should_implement": effectiveness.recommendation_score > 70,
                    "priority_level": "high" if effectiveness.recommendation_score > 80 else "medium" if effectiveness.recommendation_score > 60 else "low",
                    "expected_success_rate": f"{effectiveness.success_rate * 100:.1f}%",
                    "cost_effectiveness": "excellent" if effectiveness.cost_benefit_ratio > 2 else "good" if effectiveness.cost_benefit_ratio > 1 else "poor"
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error measuring tactic effectiveness: {e}")
        raise HTTPException(status_code=500, detail=f"Error measuring tactic effectiveness: {str(e)}")

@router.get("/tactic-effectiveness")
async def get_tactic_effectiveness_history(
    brand_id: str,
    workspace_id: str,
    tactic_type: Optional[str] = None,
    limit: int = 10,
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Get tactic effectiveness measurement history"""
    try:
        criteria = {
            "brand_id": brand_id,
            "workspace_id": workspace_id
        }
        
        if tactic_type:
            criteria["tactic_type"] = tactic_type
        
        all_effectiveness = await service.tactic_effectiveness_repo.find_all()
        effectiveness_data = [e for e in all_effectiveness if e.get("brand_id") == brand_id and e.get("workspace_id") == workspace_id]
        if tactic_type:
            effectiveness_data = [e for e in effectiveness_data if e.get("tactic_type") == tactic_type]
        
        sorted_effectiveness = sorted(effectiveness_data, key=lambda x: x.get("created_at", ""), reverse=True)[:limit]
        
        tactics = []
        for data in sorted_effectiveness:
            tactics.append({
                "effectiveness_id": data.get("id"),
                "tactic_name": data.get("tactic_name"),
                "tactic_type": data.get("tactic_type"),
                "success_rate": data.get("success_rate", 0),
                "effectiveness_level": data.get("effectiveness_level"),
                "impact_metrics": data.get("impact_metrics", {}),
                "cost_benefit_ratio": data.get("cost_benefit_ratio", 0),
                "recommendation_score": data.get("recommendation_score", 0),
                "implementation_date": data.get("implementation_date"),
                "created_at": data.get("created_at")
            })
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_tactics": len(tactics),
                "tactics": tactics,
                "summary": {
                    "avg_success_rate": sum(t["success_rate"] for t in tactics) / max(len(tactics), 1),
                    "avg_recommendation_score": sum(t["recommendation_score"] for t in tactics) / max(len(tactics), 1),
                    "high_performing_tactics": len([t for t in tactics if t["success_rate"] > 0.7]),
                    "recommended_tactics": len([t for t in tactics if t["recommendation_score"] > 70])
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting tactic effectiveness history: {e}")
        raise HTTPException(status_code=500, detail=f"Error getting tactic effectiveness history: {str(e)}")

@router.post("/roi-tracking")
async def track_roi(
    request: Dict[str, Any],
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Track ROI for GEO optimization investments"""
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        investment_amount = request.get("investment_amount", 5000.0)
        investment_type = request.get("investment_type", "content_optimization")
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        roi_tracking = await service.track_roi(
            brand_id, workspace_id, investment_amount, investment_type
        )
        
        return {
            "success": True,
            "data": {
                "roi_id": roi_tracking.id,
                "investment_amount": roi_tracking.investment_amount,
                "investment_type": roi_tracking.investment_type,
                "current_return": roi_tracking.current_return,
                "projected_return": roi_tracking.projected_return,
                "roi_percentage": roi_tracking.roi_percentage,
                "payback_period_days": roi_tracking.payback_period_days,
                "risk_assessment": roi_tracking.risk_assessment,
                "confidence_interval": roi_tracking.confidence_interval,
                "investment_date": roi_tracking.investment_date.isoformat(),
                "analysis": {
                    "investment_status": "profitable" if roi_tracking.roi_percentage > 0 else "break_even" if roi_tracking.roi_percentage == 0 else "loss",
                    "payback_timeline": f"{roi_tracking.payback_period_days} days",
                    "risk_level": roi_tracking.risk_assessment,
                    "recommendation": "continue" if roi_tracking.roi_percentage > 20 else "monitor" if roi_tracking.roi_percentage > 0 else "reconsider"
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error tracking ROI: {e}")
        raise HTTPException(status_code=500, detail=f"Error tracking ROI: {str(e)}")

@router.get("/roi-tracking")
async def get_roi_tracking_history(
    brand_id: str,
    workspace_id: str,
    investment_type: Optional[str] = None,
    limit: int = 10,
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Get ROI tracking history"""
    try:
        criteria = {
            "brand_id": brand_id,
            "workspace_id": workspace_id
        }
        
        if investment_type:
            criteria["investment_type"] = investment_type
        
        all_roi = await service.roi_tracking_repo.find_all()
        roi_data = [r for r in all_roi if r.get("brand_id") == brand_id and r.get("workspace_id") == workspace_id]
        if investment_type:
            roi_data = [r for r in roi_data if r.get("investment_type") == investment_type]
        
        sorted_roi = sorted(roi_data, key=lambda x: x.get("investment_date", ""), reverse=True)[:limit]
        
        investments = []
        for data in sorted_roi:
            investments.append({
                "roi_id": data.get("id"),
                "investment_amount": data.get("investment_amount", 0),
                "investment_type": data.get("investment_type"),
                "current_return": data.get("current_return", 0),
                "projected_return": data.get("projected_return", 0),
                "roi_percentage": data.get("roi_percentage", 0),
                "payback_period_days": data.get("payback_period_days", 0),
                "risk_assessment": data.get("risk_assessment"),
                "confidence_interval": data.get("confidence_interval", {}),
                "investment_date": data.get("investment_date"),
                "created_at": data.get("created_at")
            })
        
        total_investment = sum(i["investment_amount"] for i in investments)
        total_return = sum(i["current_return"] for i in investments)
        overall_roi = ((total_return - total_investment) / max(total_investment, 1)) * 100
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_investments": len(investments),
                "investments": investments,
                "portfolio_summary": {
                    "total_invested": total_investment,
                    "total_current_return": total_return,
                    "overall_roi_percentage": overall_roi,
                    "profitable_investments": len([i for i in investments if i["roi_percentage"] > 0]),
                    "avg_payback_period": sum(i["payback_period_days"] for i in investments) / max(len(investments), 1),
                    "risk_distribution": {
                        "low": len([i for i in investments if i["risk_assessment"] == "low"]),
                        "medium": len([i for i in investments if i["risk_assessment"] == "medium"]),
                        "high": len([i for i in investments if i["risk_assessment"] == "high"]),
                        "very_high": len([i for i in investments if i["risk_assessment"] == "very_high"])
                    }
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting ROI tracking history: {e}")
        raise HTTPException(status_code=500, detail=f"Error getting ROI tracking history: {str(e)}")

@router.post("/impact-prediction")
async def predict_optimization_impact(
    request: Dict[str, Any],
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Predict the impact of optimization efforts using machine learning"""
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        optimization_type = request.get("optimization_type", "content_optimization")
        time_horizon_days = request.get("time_horizon_days", 30)
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        prediction = await service.predict_optimization_impact(
            brand_id, workspace_id, optimization_type, time_horizon_days
        )
        
        return {
            "success": True,
            "data": {
                "prediction_id": prediction.id,
                "optimization_type": prediction.optimization_type,
                "time_horizon_days": prediction.time_horizon_days,
                "predicted_impact": prediction.predicted_impact,
                "confidence_score": prediction.confidence_score,
                "prediction_accuracy": prediction.prediction_accuracy,
                "success_probability": prediction.success_probability,
                "risk_factors": prediction.risk_factors,
                "created_at": prediction.created_at.isoformat(),
                "forecast_summary": {
                    "expected_mention_increase": f"{prediction.predicted_impact.get('mention_change_percentage', 0):.1f}%",
                    "visibility_improvement": f"+{prediction.predicted_impact.get('visibility_improvement', 0):.1f} points",
                    "citation_growth": f"+{prediction.predicted_impact.get('citation_increase', 0):.1f} citations",
                    "sentiment_boost": f"+{prediction.predicted_impact.get('sentiment_improvement', 0):.2f} points",
                    "overall_success_likelihood": f"{prediction.success_probability * 100:.1f}%",
                    "confidence_level": f"{prediction.confidence_score * 100:.1f}%"
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error predicting optimization impact: {e}")
        raise HTTPException(status_code=500, detail=f"Error predicting optimization impact: {str(e)}")

@router.get("/impact-prediction")
async def get_impact_predictions(
    brand_id: str,
    workspace_id: str,
    optimization_type: Optional[str] = None,
    limit: int = 10,
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Get impact prediction history"""
    try:
        criteria = {
            "brand_id": brand_id,
            "workspace_id": workspace_id
        }
        
        if optimization_type:
            criteria["optimization_type"] = optimization_type
        
        all_predictions = await service.impact_prediction_repo.find_all()
        predictions_data = [p for p in all_predictions if p.get("brand_id") == brand_id and p.get("workspace_id") == workspace_id]
        if optimization_type:
            predictions_data = [p for p in predictions_data if p.get("optimization_type") == optimization_type]
        
        sorted_predictions = sorted(predictions_data, key=lambda x: x.get("created_at", ""), reverse=True)[:limit]
        
        predictions = []
        for data in sorted_predictions:
            predictions.append({
                "prediction_id": data.get("id"),
                "optimization_type": data.get("optimization_type"),
                "time_horizon_days": data.get("time_horizon_days", 30),
                "predicted_impact": data.get("predicted_impact", {}),
                "confidence_score": data.get("confidence_score", 0),
                "prediction_accuracy": data.get("prediction_accuracy", 0),
                "success_probability": data.get("success_probability", 0),
                "risk_factors": data.get("risk_factors", []),
                "created_at": data.get("created_at"),
                "validation_date": data.get("validation_date"),
                "actual_impact": data.get("actual_impact")
            })
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_predictions": len(predictions),
                "predictions": predictions,
                "prediction_summary": {
                    "avg_confidence_score": sum(p["confidence_score"] for p in predictions) / max(len(predictions), 1),
                    "avg_success_probability": sum(p["success_probability"] for p in predictions) / max(len(predictions), 1),
                    "high_confidence_predictions": len([p for p in predictions if p["confidence_score"] > 0.8]),
                    "validated_predictions": len([p for p in predictions if p["validation_date"]]),
                    "optimization_types": list(set(p["optimization_type"] for p in predictions))
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting impact predictions: {e}")
        raise HTTPException(status_code=500, detail=f"Error getting impact predictions: {str(e)}")

@router.get("/correlations")
async def get_performance_correlations(
    brand_id: str,
    workspace_id: str,
    service: PerformanceCorrelationService = Depends(get_performance_service)
) -> Dict:
    """Get comprehensive performance correlations analysis"""
    try:
        correlations = await service.get_performance_correlations(brand_id, workspace_id)
        
        correlation_data = []
        for correlation in correlations:
            correlation_data.append({
                "correlation_id": correlation.id,
                "correlation_type": correlation.correlation_type.value,
                "correlation_data": correlation.correlation_data,
                "statistical_metrics": correlation.statistical_metrics,
                "insights": correlation.insights,
                "recommendations": correlation.recommendations,
                "created_at": correlation.created_at.isoformat(),
                "updated_at": correlation.updated_at.isoformat()
            })
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "total_correlations": len(correlation_data),
                "correlations": correlation_data,
                "correlation_summary": {
                    "correlation_types": list(set(c["correlation_type"] for c in correlation_data)),
                    "total_insights": sum(len(c["insights"]) for c in correlation_data),
                    "total_recommendations": sum(len(c["recommendations"]) for c in correlation_data),
                    "latest_analysis": max([c["updated_at"] for c in correlation_data]) if correlation_data else None
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting performance correlations: {e}")
        raise HTTPException(status_code=500, detail=f"Error getting performance correlations: {str(e)}")
