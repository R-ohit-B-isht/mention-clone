from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.domains.brand_management.core.entities.brand import Brand, BrandStatus
from app.domains.brand_management.core.services.brand_service import BrandService

router = APIRouter(prefix="/api/brands", tags=["Brands"])
brand_service = BrandService()


class CreateBrandRequest(BaseModel):
    name: str
    workspace_id: str
    industry: str
    competitors: List[str]
    monitoring_goals: List[str]
    keywords: Optional[List[str]] = []


class BrandResponse(BaseModel):
    id: str
    name: str
    workspace_id: str
    industry: str
    competitors: List[str]
    monitoring_goals: List[str]
    keywords: List[str]
    status: str
    created_at: str


@router.post("/", response_model=BrandResponse)
async def create_brand(request: CreateBrandRequest):
    """Create a new brand"""
    try:
        brand = await brand_service.create_brand(
            name=request.name,
            workspace_id=request.workspace_id,
            industry=request.industry,
            competitors=request.competitors,
            monitoring_goals=request.monitoring_goals,
            keywords=request.keywords or [request.name.lower()]
        )
        return BrandResponse(
            id=brand.id,
            name=brand.name,
            workspace_id=brand.workspace_id,
            industry=brand.industry,
            competitors=brand.competitors,
            monitoring_goals=brand.monitoring_goals,
            keywords=brand.keywords,
            status=brand.status.value,
            created_at=brand.created_at
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/workspace/{workspace_id}", response_model=List[BrandResponse])
async def get_brands_by_workspace(workspace_id: str):
    """Get all brands for a workspace"""
    try:
        brands = await brand_service.get_brands_by_workspace(workspace_id)
        return [BrandResponse(
            id=brand.id,
            name=brand.name,
            workspace_id=brand.workspace_id,
            industry=brand.industry,
            competitors=brand.competitors,
            monitoring_goals=brand.monitoring_goals,
            keywords=brand.keywords,
            status=brand.status.value,
            created_at=brand.created_at
        ) for brand in brands]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=List[BrandResponse])
async def get_all_brands():
    """Get all brands"""
    try:
        brands = await brand_service.get_all_brands()
        return [BrandResponse(
            id=brand.id,
            name=brand.name,
            workspace_id=brand.workspace_id,
            industry=brand.industry,
            competitors=brand.competitors,
            monitoring_goals=brand.monitoring_goals,
            keywords=brand.keywords,
            status=brand.status.value,
            created_at=brand.created_at
        ) for brand in brands]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{brand_id}", response_model=BrandResponse)
async def get_brand(brand_id: str):
    """Get brand details"""
    brand = await brand_service.get_brand(brand_id)
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    
    return BrandResponse(
        id=brand.id,
        name=brand.name,
        workspace_id=brand.workspace_id,
        industry=brand.industry,
        competitors=brand.competitors,
        monitoring_goals=brand.monitoring_goals,
        keywords=brand.keywords,
        status=brand.status.value,
        created_at=brand.created_at
    )


@router.put("/{brand_id}", response_model=BrandResponse)
async def update_brand(brand_id: str, request: CreateBrandRequest):
    """Update brand details"""
    try:
        brand = await brand_service.update_brand(
            brand_id,
            name=request.name,
            workspace_id=request.workspace_id,
            industry=request.industry,
            competitors=request.competitors,
            monitoring_goals=request.monitoring_goals,
            keywords=request.keywords or [request.name.lower()]
        )
        if not brand:
            raise HTTPException(status_code=404, detail="Brand not found")
        
        return BrandResponse(
            id=brand.id,
            name=brand.name,
            workspace_id=brand.workspace_id,
            industry=brand.industry,
            competitors=brand.competitors,
            monitoring_goals=brand.monitoring_goals,
            keywords=brand.keywords,
            status=brand.status.value,
            created_at=brand.created_at
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{brand_id}")
async def delete_brand(brand_id: str):
    """Delete a brand (soft delete)"""
    success = await brand_service.delete_brand(brand_id)
    if not success:
        raise HTTPException(status_code=404, detail="Brand not found")
    
    return {"message": "Brand deleted successfully"}
