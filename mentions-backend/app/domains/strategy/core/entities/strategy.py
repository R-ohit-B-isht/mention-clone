from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

class StrategyRecommendation(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    category: str  # "content", "competitor", "authority", "optimization"
    priority: int = Field(ge=1, le=5)  # 1 = highest priority
    confidence_score: float = Field(ge=0.0, le=1.0)
    expected_impact: str  # "high", "medium", "low"
    implementation_effort: str  # "high", "medium", "low"
    brand_id: str
    workspace_id: str
    
    suggested_content: Optional[List[str]] = None
    target_keywords: Optional[List[str]] = None
    content_gaps: Optional[List[str]] = None
    
    competitor_insights: Optional[Dict[str, Any]] = None
    competitive_advantages: Optional[List[str]] = None
    market_opportunities: Optional[List[str]] = None
    
    authority_sources: Optional[List[str]] = None
    citation_opportunities: Optional[List[str]] = None
    backlink_strategies: Optional[List[str]] = None
    
    action_items: List[str] = []
    success_metrics: List[str] = []
    timeline_weeks: Optional[int] = None
    
    status: str = "pending"  # "pending", "in_progress", "completed", "dismissed"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    effectiveness_score: Optional[float] = None

class StrategyPlaybook(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    industry: str
    brand_id: str
    workspace_id: str
    
    recommendations: List[StrategyRecommendation] = []
    success_patterns: List[Dict[str, Any]] = []
    competitive_landscape: Dict[str, Any] = {}
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
