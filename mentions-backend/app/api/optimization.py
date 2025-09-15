from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.domains.optimization.core.services.optimization_service import OptimizationService

router = APIRouter(prefix="/api/optimization", tags=["optimization"])

optimization_service = OptimizationService()

@router.post("/analyze")
async def generate_optimization_analysis(request: Dict[str, str]):
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        analysis = await optimization_service.generate_optimization_analysis(brand_id, workspace_id)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating optimization analysis: {str(e)}")

@router.get("/analyses/{brand_id}/{workspace_id}")
async def get_optimization_analyses(brand_id: str, workspace_id: str):
    try:
        analyses = await optimization_service.get_optimization_analyses(brand_id, workspace_id)
        return analyses
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting optimization analyses: {str(e)}")

@router.get("/analyses")
async def get_analyses(workspace_id: str, brand_name: str):
    try:
        analyses = await optimization_service.get_optimization_analyses_by_workspace(workspace_id, brand_name)
        return {"analyses": analyses}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting analyses: {str(e)}")

@router.get("/analyses/{workspace_id}")
async def get_analyses_by_workspace(workspace_id: str):
    try:
        analyses = await optimization_service.get_optimization_analyses_by_workspace(workspace_id, "")
        return {"analyses": analyses}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting analyses: {str(e)}")

@router.post("/generate")
async def generate_optimization_simple(request: Dict[str, str]):
    """Generate optimization analysis with simple interface"""
    try:
        brand_id = request.get("brand_id")
        workspace_id = request.get("workspace_id")
        
        if not brand_id or not workspace_id:
            raise HTTPException(status_code=400, detail="brand_id and workspace_id are required")
        
        analysis = await optimization_service.generate_optimization_analysis(brand_id, workspace_id)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating optimization analysis: {str(e)}")
