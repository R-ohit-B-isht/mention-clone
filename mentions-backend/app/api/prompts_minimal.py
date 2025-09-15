from fastapi import APIRouter

router = APIRouter(prefix="/api/prompts", tags=["prompts"])

@router.get("/test")
async def test_endpoint():
    """Minimal test endpoint"""
    return {"status": "ok", "message": "Minimal router working"}
