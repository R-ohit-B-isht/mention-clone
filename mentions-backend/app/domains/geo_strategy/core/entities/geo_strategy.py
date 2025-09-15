from dataclasses import dataclass
from typing import List, Dict, Any, Optional
from datetime import datetime
from enum import Enum
import uuid

class StrategyType(Enum):
    CONTENT_OPTIMIZATION = "content_optimization"
    KEYWORD_TARGETING = "keyword_targeting"
    COMPETITIVE_POSITIONING = "competitive_positioning"
    BRAND_AWARENESS = "brand_awareness"
    THOUGHT_LEADERSHIP = "thought_leadership"

class Priority(Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"

class ImplementationStatus(Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    PAUSED = "paused"

@dataclass
class GEORecommendation:
    id: str
    strategy_type: StrategyType
    title: str
    description: str
    priority: Priority
    impact_score: float
    effort_estimate: int  # hours
    expected_roi: float
    target_keywords: List[str]
    target_ai_models: List[str]
    implementation_steps: List[str]
    success_metrics: List[str]
    timeline_weeks: int
    confidence_score: float
    created_at: datetime
    status: ImplementationStatus
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())
        if not self.created_at:
            self.created_at = datetime.utcnow()

@dataclass
class CompetitorGap:
    competitor_name: str
    gap_description: str
    opportunity_score: float
    recommended_actions: List[str]
    target_queries: List[str]

@dataclass
class KeywordOpportunity:
    keyword: str
    search_volume: int
    competition_level: str
    current_ranking: Optional[int]
    opportunity_score: float
    recommended_content_type: str

@dataclass
class GEOStrategy:
    id: str
    brand_id: str
    workspace_id: str
    strategy_name: str
    created_at: datetime
    updated_at: datetime
    
    recommendations: List[GEORecommendation]
    competitor_gaps: List[CompetitorGap]
    keyword_opportunities: List[KeywordOpportunity]
    
    overall_strategy_score: float
    implementation_priority: Priority
    estimated_timeline_weeks: int
    expected_visibility_increase: float
    
    analysis_date: datetime
    next_review_date: datetime
    strategy_version: str
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())
        if not self.created_at:
            self.created_at = datetime.utcnow()
        if not self.updated_at:
            self.updated_at = datetime.utcnow()
        if not self.analysis_date:
            self.analysis_date = datetime.utcnow()
        if not self.strategy_version:
            self.strategy_version = "1.0"

@dataclass
class StrategyImplementationPlan:
    id: str
    strategy_id: str
    brand_id: str
    workspace_id: str
    
    phase_1_recommendations: List[GEORecommendation]
    phase_2_recommendations: List[GEORecommendation]
    phase_3_recommendations: List[GEORecommendation]
    
    total_timeline_weeks: int
    total_effort_hours: int
    estimated_budget: float
    required_resources: List[str]
    
    success_metrics: List[str]
    milestone_dates: List[datetime]
    progress_tracking: Dict[str, Any]
    
    created_at: datetime
    updated_at: datetime
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())
        if not self.created_at:
            self.created_at = datetime.utcnow()
        if not self.updated_at:
            self.updated_at = datetime.utcnow()
