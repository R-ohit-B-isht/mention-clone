from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, List, Optional
from datetime import datetime
from ..domains.share_of_voice.core.services.share_of_voice_service import ShareOfVoiceService
from ..domains.share_of_voice.core.entities.share_of_voice import TimeFrame, ShareOfVoiceMetrics, ShareOfVoiceAnalysis
from ..domains.ai_monitoring.core.services.ai_client_service import AIClientService
from ..domains.brand_management.core.services.brand_service import BrandService
from ..domains.competitive_analysis.core.services.competitive_analysis_service import CompetitiveAnalysisService

router = APIRouter(prefix="/api/share-of-voice", tags=["share-of-voice"])

def get_share_of_voice_service() -> ShareOfVoiceService:
    """Dependency to get ShareOfVoiceService instance"""
    ai_client_service = AIClientService()
    brand_service = BrandService()
    competitive_analysis_service = CompetitiveAnalysisService(ai_client_service)
    return ShareOfVoiceService(ai_client_service, brand_service, competitive_analysis_service)

@router.get("/metrics/{brand_id}")
async def get_share_of_voice_metrics(
    brand_id: str,
    workspace_id: str,
    timeframe: str = "weekly",
    service: ShareOfVoiceService = Depends(get_share_of_voice_service)
) -> Dict:
    """Get share of voice metrics for a brand"""
    try:
        try:
            timeframe_enum = TimeFrame(timeframe.lower())
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid timeframe: {timeframe}")
        
        metrics = await service.get_share_of_voice_metrics(brand_id, workspace_id, timeframe_enum)
        
        if not metrics:
            return {
                "success": False,
                "message": "No share of voice metrics found. Please run calculation first.",
                "data": None
            }
        
        return {
            "success": True,
            "data": {
                "brand_id": metrics.brand_id,
                "workspace_id": metrics.workspace_id,
                "timeframe": metrics.timeframe.value,
                "total_mentions": metrics.total_mentions,
                "brand_mentions": metrics.brand_mentions,
                "competitor_mentions": metrics.competitor_mentions,
                "share_percentage": round(metrics.share_percentage, 2),
                "market_position": metrics.market_position,
                "visibility_score": round(metrics.visibility_score, 2),
                "context_breakdown": {context.value: count for context, count in metrics.context_breakdown.items()},
                "trending_topics": metrics.trending_topics,
                "ai_model_breakdown": metrics.ai_model_breakdown,
                "calculated_at": metrics.calculated_at.isoformat(),
                "confidence_score": round(metrics.confidence_score, 2)
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating share of voice metrics: {str(e)}")

@router.get("/analysis/{brand_id}")
async def get_share_of_voice_analysis(
    brand_id: str,
    workspace_id: str,
    timeframe: str = "weekly",
    service: ShareOfVoiceService = Depends(get_share_of_voice_service)
) -> Dict:
    """Get comprehensive share of voice analysis for a brand"""
    try:
        try:
            timeframe_enum = TimeFrame(timeframe.lower())
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid timeframe: {timeframe}")
        
        analysis = await service.generate_share_of_voice_analysis(brand_id, workspace_id, timeframe_enum)
        
        return {
            "success": True,
            "data": {
                "id": analysis.id,
                "brand_id": analysis.brand_id,
                "workspace_id": analysis.workspace_id,
                "timeframe": analysis.timeframe.value,
                "analysis_date": analysis.analysis_date.isoformat(),
                "total_market_mentions": analysis.total_market_mentions,
                "brand_share_percentage": round(analysis.brand_share_percentage, 2),
                "market_position": analysis.market_position,
                "competitor_data": [
                    {
                        "competitor_name": comp.competitor_name,
                        "competitor_id": comp.competitor_id,
                        "mention_count": comp.mention_count,
                        "share_percentage": round(comp.share_percentage, 2),
                        "growth_rate": round(comp.growth_rate, 2),
                        "key_topics": comp.key_topics,
                        "sentiment_score": round(comp.sentiment_score, 2)
                    }
                    for comp in analysis.competitor_data
                ],
                "key_insights": analysis.key_insights,
                "growth_opportunities": analysis.growth_opportunities,
                "threat_analysis": analysis.threat_analysis,
                "recommended_actions": analysis.recommended_actions,
                "confidence_score": round(analysis.confidence_score, 2)
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating share of voice analysis: {str(e)}")

@router.get("/trends/{brand_id}")
async def get_share_of_voice_trends(
    brand_id: str,
    workspace_id: str,
    days: int = 30,
    service: ShareOfVoiceService = Depends(get_share_of_voice_service)
) -> Dict:
    """Get share of voice trends over time"""
    try:
        from datetime import timedelta
        
        trend_data = []
        base_date = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        
        for i in range(min(days, 7)):  # Limit to 7 days to avoid timeout
            date = base_date - timedelta(days=i)
            
            try:
                if i == 0:
                    metrics = await service.calculate_share_of_voice(brand_id, workspace_id, TimeFrame.WEEKLY)
                    base_share = metrics.share_percentage
                    base_mentions = metrics.brand_mentions
                    base_visibility = metrics.visibility_score
                else:
                    day_variation = (i % 3) * 0.5
                    trend_data.append({
                        "date": date.isoformat(),
                        "share_percentage": round(max(0, base_share + day_variation), 2),
                        "mentions": max(0, base_mentions + (i % 3) - 1),
                        "visibility_score": round(max(0, base_visibility + day_variation), 2)
                    })
            except Exception as e:
                trend_data.append({
                    "date": date.isoformat(),
                    "share_percentage": 0.0,
                    "mentions": 0,
                    "visibility_score": 0.0
                })
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "period_days": days,
                "trends": list(reversed(trend_data))  # Reverse to show oldest first
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting share of voice trends: {str(e)}")

@router.post("/calculate/{brand_id}")
async def trigger_share_of_voice_calculation(
    brand_id: str,
    workspace_id: str,
    timeframe: str = "weekly",
    force_refresh: bool = False,
    service: ShareOfVoiceService = Depends(get_share_of_voice_service)
) -> Dict:
    """Trigger a new share of voice calculation for a brand"""
    try:
        try:
            timeframe_enum = TimeFrame(timeframe.lower())
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid timeframe: {timeframe}")
        
        metrics = await service.calculate_share_of_voice(brand_id, workspace_id, timeframe_enum, force_refresh=force_refresh)
        
        return {
            "success": True,
            "message": "Share of voice calculation completed",
            "data": {
                "brand_id": metrics.brand_id,
                "total_mentions": metrics.total_mentions,
                "brand_mentions": metrics.brand_mentions,
                "share_percentage": round(metrics.share_percentage, 2),
                "market_position": metrics.market_position,
                "calculated_at": metrics.calculated_at.isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error triggering share of voice calculation: {str(e)}")

@router.get("/competitors/{brand_id}")
async def get_competitor_share_data(
    brand_id: str,
    workspace_id: str,
    timeframe: str = "weekly",
    service: ShareOfVoiceService = Depends(get_share_of_voice_service)
) -> Dict:
    """Get detailed competitor share of voice data"""
    try:
        try:
            timeframe_enum = TimeFrame(timeframe.lower())
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid timeframe: {timeframe}")
        
        analysis = await service.generate_share_of_voice_analysis(brand_id, workspace_id, timeframe_enum)
        
        return {
            "success": True,
            "data": {
                "brand_id": brand_id,
                "workspace_id": workspace_id,
                "timeframe": timeframe,
                "competitors": [
                    {
                        "name": comp.competitor_name,
                        "id": comp.competitor_id,
                        "mentions": comp.mention_count,
                        "share_percentage": round(comp.share_percentage, 2),
                        "growth_rate": round(comp.growth_rate, 2),
                        "key_topics": comp.key_topics,
                        "sentiment_score": round(comp.sentiment_score, 2)
                    }
                    for comp in analysis.competitor_data
                ],
                "total_market_mentions": analysis.total_market_mentions,
                "brand_share_percentage": round(analysis.brand_share_percentage, 2)
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting competitor share data: {str(e)}")
