from dataclasses import dataclass
from typing import List, Dict, Optional
from datetime import datetime
from enum import Enum

class GapType(Enum):
    TOPIC_COVERAGE = "topic_coverage"
    COMPETITOR_ADVANTAGE = "competitor_advantage"
    MARKET_OPPORTUNITY = "market_opportunity"
    CONTENT_QUALITY = "content_quality"
    SENTIMENT_GAP = "sentiment_gap"

class Priority(Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"

@dataclass
class ContentGap:
    id: str
    brand_id: str
    workspace_id: str
    gap_type: GapType
    title: str
    description: str
    priority: Priority
    impact_score: float
    effort_estimate: int  # hours
    competitor_advantage: Optional[str]
    missing_topics: List[str]
    recommended_actions: List[str]
    potential_roi: float
    confidence_score: float
    identified_at: datetime
    status: str = "identified"

@dataclass
class ContentGapAnalysis:
    id: str
    brand_id: str
    workspace_id: str
    analysis_date: datetime
    total_gaps_identified: int
    high_priority_gaps: int
    medium_priority_gaps: int
    low_priority_gaps: int
    gaps: List[ContentGap]
    market_coverage_score: float
    competitor_comparison: Dict[str, float]
    recommended_content_themes: List[str]
    quick_wins: List[ContentGap]
    long_term_opportunities: List[ContentGap]
    overall_content_health: float
    next_analysis_date: datetime
