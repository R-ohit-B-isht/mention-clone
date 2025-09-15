from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.domains.brand_detection.core.services.brand_detection_service import BrandDetectionService

router = APIRouter(prefix="/api/brand-detection", tags=["Brand Detection"])
brand_detection_service = BrandDetectionService()


class BrandDetectionRequest(BaseModel):
    input: str


class BrandDetectionResult(BaseModel):
    brand_name: str
    industry: str
    description: str
    competitors: List[str]
    confidence: int


@router.post("/detect", response_model=BrandDetectionResult)
async def detect_brand(request: BrandDetectionRequest):
    try:
        input_text = request.input.strip()
        if not input_text:
            raise HTTPException(status_code=400, detail="Input cannot be empty")
        
        result = brand_detection_service.detect_brand(input_text, strategy='ai_powered')
        
        return BrandDetectionResult(
            brand_name=result['brand_name'],
            industry=result['industry'],
            description=result['description'],
            competitors=result['competitors'],
            confidence=result['confidence']
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Brand detection failed: {str(e)}")
