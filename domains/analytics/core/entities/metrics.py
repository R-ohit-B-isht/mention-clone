from dataclasses import dataclass
from typing import Dict, List
from enum import Enum


class MetricType(Enum):
    VISIBILITY_SCORE = "visibility_score"
    MENTION_COUNT = "mention_count"
    SENTIMENT_SCORE = "sentiment_score"
    POSITION_AVERAGE = "position_average"
    COMPETITOR_COMPARISON = "competitor_comparison"


@dataclass
class VisibilityMetrics:
    workspace_id: str
    brand_name: str
    total_mentions: int
    visibility_score: float
    average_position: float
    sentiment_breakdown: Dict[str, int]
    period_start: str
    period_end: str
    
    def __post_init__(self):
        if not (0.0 <= self.visibility_score <= 100.0):
            raise ValueError("Visibility score must be between 0 and 100")
        if self.total_mentions < 0:
            raise ValueError("Total mentions cannot be negative")


@dataclass
class CompetitorMetrics:
    brand_name: str
    competitor_name: str
    brand_mentions: int
    competitor_mentions: int
    brand_visibility: float
    competitor_visibility: float
    market_share_percentage: float
    
    def __post_init__(self):
        if not (0.0 <= self.market_share_percentage <= 100.0):
            raise ValueError("Market share must be between 0 and 100")


@dataclass
class TrendData:
    metric_type: MetricType
    brand_name: str
    data_points: List[Dict[str, float]]
    period_days: int
    
    def __post_init__(self):
        if self.period_days <= 0:
            raise ValueError("Period must be positive")
        if not self.data_points:
            raise ValueError("Data points cannot be empty")
