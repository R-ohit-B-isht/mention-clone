from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.domains.workspace_management.core.services.workspace_service import WorkspaceService
from app.domains.brand_management.core.services.brand_service import BrandService
from app.domains.brand_detection.core.services.brand_detection_service import BrandDetectionService

router = APIRouter(prefix="/api/onboarding", tags=["Onboarding"])

workspace_service = WorkspaceService()
brand_service = BrandService()
brand_detection_service = BrandDetectionService()

class StartOnboardingRequest(BaseModel):
    user_email: str
    user_name: str
    brand_input: str

class OnboardingResponse(BaseModel):
    workspace_id: str
    brand_id: str
    brand_name: str
    industry: str
    competitors: List[str]
    onboarding_complete: bool

@router.post("/start", response_model=OnboardingResponse)
async def start_onboarding(request: StartOnboardingRequest):
    try:
        print(f"Starting onboarding for user: {request.user_name}, brand: {request.brand_input}")
        
        brand_detection = brand_detection_service.detect_brand(request.brand_input)
        print(f"Brand detection result: {brand_detection}")
        
        workspace_name = f"{brand_detection['brand_name']} Workspace"
        print(f"Creating workspace: {workspace_name}")
        
        workspace = await workspace_service.create_workspace(
            user_id="default-user",
            name=workspace_name
        )
        print(f"Workspace created: {workspace.id}")
        
        print(f"Creating brand with competitors: {brand_detection['competitors']}")
        brand = await brand_service.create_brand(
            workspace_id=workspace.id,
            name=brand_detection['brand_name'],
            industry=brand_detection['industry'],
            competitors=brand_detection['competitors'],
            monitoring_goals=["Brand mentions", "Competitor analysis", "Market sentiment"]
        )
        print(f"Brand created: {brand.id}")
        
        return OnboardingResponse(
            workspace_id=workspace.id,
            brand_id=brand.id,
            brand_name=brand.name,
            industry=brand.industry,
            competitors=brand.competitors,
            onboarding_complete=True
        )
    
    except Exception as e:
        print(f"Onboarding error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Onboarding failed: {str(e)}")

@router.post("/complete/{workspace_id}")
async def complete_onboarding(workspace_id: str):
    try:
        return {"status": "completed", "workspace_id": workspace_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error completing onboarding: {str(e)}")
