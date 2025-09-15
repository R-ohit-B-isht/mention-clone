from dataclasses import dataclass
from typing import List, Dict, Optional
from enum import Enum


class TrendDirection(Enum):
    INCREASING = "increasing"
    DECREASING = "decreasing"
    STABLE = "stable"


class PatternType(Enum):
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    YEARLY = "yearly"


class Significance(Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


@dataclass
class TimeSeriesData:
    date: str
    mentions: int
    visibility_score: float
    sentiment_score: float
    position_average: float
    
    def __post_init__(self):
        if self.mentions < 0:
            raise ValueError("Mentions count cannot be negative")
        if not (0.0 <= self.visibility_score <= 100.0):
            raise ValueError("Visibility score must be between 0 and 100")
        if not (0.0 <= self.sentiment_score <= 100.0):
            raise ValueError("Sentiment score must be between 0 and 100")


@dataclass
class SeasonalPattern:
    period: str
    pattern_type: PatternType
    strength: float
    description: str
    cycle_metadata: Optional[Dict] = None
    
    def __post_init__(self):
        if not (0.0 <= self.strength <= 1.0):
            raise ValueError("Pattern strength must be between 0 and 1")


@dataclass
class ForecastData:
    date: str
    predicted_mentions: float
    confidence_lower: float
    confidence_upper: float
    actual_mentions: Optional[int] = None
    model_accuracy: Optional[float] = None
    
    def __post_init__(self):
        if self.predicted_mentions < 0:
            raise ValueError("Predicted mentions cannot be negative")
        if self.confidence_lower > self.confidence_upper:
            raise ValueError("Confidence lower bound cannot be greater than upper bound")


@dataclass
class TrendAnalysis:
    trend_direction: TrendDirection
    trend_strength: float
    change_percentage: float
    significance: Significance
    statistical_confidence: Optional[float] = None
    
    def __post_init__(self):
        if not (0.0 <= self.trend_strength <= 1.0):
            raise ValueError("Trend strength must be between 0 and 1")


@dataclass
class CorrelationAnalysis:
    competitor: str
    correlation: float
    relationship: str
    statistical_significance: float
    sample_size: int
    
    def __post_init__(self):
        if not (-1.0 <= self.correlation <= 1.0):
            raise ValueError("Correlation must be between -1 and 1")
        if self.sample_size < 0:
            raise ValueError("Sample size cannot be negative")


@dataclass
class ExternalEventCorrelation:
    event_type: str
    correlation: float
    description: str
    confidence: float
    event_date: Optional[str] = None
    impact_magnitude: Optional[float] = None
    
    def __post_init__(self):
        if not (-1.0 <= self.correlation <= 1.0):
            raise ValueError("Correlation must be between -1 and 1")
        if not (0.0 <= self.confidence <= 1.0):
            raise ValueError("Confidence must be between 0 and 1")
