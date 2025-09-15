from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List, Dict, Any
from app.domains.analytics.core.services.time_series_service import TimeSeriesService

router = APIRouter(prefix="/api/analytics/time-series", tags=["time-series"])

time_series_service = TimeSeriesService()

@router.post("/analyze")
async def analyze_time_series(request: Dict[str, Any]):
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        metric_name = request.get("metric_name", "mentions")
        period_days = request.get("period_days", 30)
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        analysis = await time_series_service.analyze_trend(brand_id, workspace_id, metric_name, period_days)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing time series: {str(e)}")

@router.get("/data/{brand_id}/{workspace_id}")
async def get_time_series_data(brand_id: str, workspace_id: str, limit: int = 10):
    try:
        data = await time_series_service.get_time_series_data(brand_id, workspace_id, limit)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting time series data: {str(e)}")

@router.get("/time-series")
async def get_time_series_analytics(
    workspace_id: str = Query(..., description="Workspace ID"),
    brand_name: str = Query(..., description="Brand name to analyze"),
    range: str = Query("30d", description="Time range (7d, 30d, 90d, 1y)"),
    metric: str = Query("mentions", description="Metric to analyze (mentions, visibility, sentiment, position)")
):
    """Get comprehensive time series analytics for a brand"""
    try:
        analytics = await time_series_service.get_time_series_analytics(
            workspace_id=workspace_id,
            brand_name=brand_name,
            time_range=range,
            metric=metric
        )
        return analytics
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get time series analytics: {str(e)}")


@router.get("/correlations")
async def get_correlation_analysis(
    workspace_id: str = Query(..., description="Workspace ID"),
    brand_name: str = Query(..., description="Brand name to analyze"),
    competitors: List[str] = Query(..., description="List of competitor names")
):
    """Get correlation analysis between brand and competitors"""
    try:
        correlations = await time_series_service.get_correlation_analysis(
            workspace_id=workspace_id,
            brand_name=brand_name,
            competitor_names=competitors
        )
        return correlations
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get correlation analysis: {str(e)}")


@router.get("/seasonal-patterns")
async def get_seasonal_patterns(
    workspace_id: str = Query(..., description="Workspace ID"),
    brand_name: str = Query(..., description="Brand name to analyze"),
    pattern_type: Optional[str] = Query(None, description="Pattern type to filter (weekly, monthly, quarterly)")
):
    """Get detected seasonal patterns for a brand"""
    try:
        analytics = await time_series_service.get_time_series_analytics(
            workspace_id=workspace_id,
            brand_name=brand_name,
            time_range="90d",
            metric="mentions"
        )
        
        patterns = analytics.get('seasonal_patterns', [])
        
        if pattern_type:
            patterns = [p for p in patterns if p.get('pattern_type') == pattern_type]
        
        return {'seasonal_patterns': patterns}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get seasonal patterns: {str(e)}")


@router.get("/forecasts")
async def get_forecasts(
    workspace_id: str = Query(..., description="Workspace ID"),
    brand_name: str = Query(..., description="Brand name to analyze"),
    days: int = Query(14, description="Number of days to forecast"),
    metric: str = Query("mentions", description="Metric to forecast")
):
    """Get forecasting data for a brand"""
    try:
        analytics = await time_series_service.get_time_series_analytics(
            workspace_id=workspace_id,
            brand_name=brand_name,
            time_range="90d",
            metric=metric
        )
        
        return {'forecast': analytics.get('forecast', [])}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get forecasts: {str(e)}")


@router.get("/trend-analysis")
async def get_trend_analysis(
    workspace_id: str = Query(..., description="Workspace ID"),
    brand_name: str = Query(..., description="Brand name to analyze"),
    range: str = Query("30d", description="Time range for trend analysis"),
    metric: str = Query("mentions", description="Metric to analyze trends for")
):
    """Get trend analysis for a brand metric"""
    try:
        analytics = await time_series_service.get_time_series_analytics(
            workspace_id=workspace_id,
            brand_name=brand_name,
            time_range=range,
            metric=metric
        )
        
        return {'trend_analysis': analytics.get('trend_analysis', {})}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get trend analysis: {str(e)}")

@router.post("/analyze-trend")
async def analyze_trend_endpoint(request: Dict[str, Any]):
    """Generate and store trend analysis data"""
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        brand_name = request.get("brand_name", "Tesla")
        period_days = request.get("period_days", 30)
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        analysis = await time_series_service.analyze_trend(brand_id, workspace_id, "mentions", period_days)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing trend: {str(e)}")
