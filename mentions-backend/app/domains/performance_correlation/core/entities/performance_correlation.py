from dataclasses import dataclass
from datetime import datetime
from typing import List, Dict, Optional, Any
from enum import Enum

class CorrelationType(Enum):
    CONTENT_IMPACT = "content_impact"
    TACTIC_EFFECTIVENESS = "tactic_effectiveness"
    ROI_TRACKING = "roi_tracking"
    IMPACT_PREDICTION = "impact_prediction"

class EffectivenessLevel(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    VERY_HIGH = "very_high"

@dataclass
class ContentChangeImpact:
    id: str
    brand_id: str
    workspace_id: str
    change_description: str
    change_date: datetime
    before_metrics: Dict[str, float]
    after_metrics: Dict[str, float]
    impact_score: float
    confidence_level: float
    correlation_strength: float
    statistical_significance: float
    created_at: datetime

@dataclass
class TacticEffectiveness:
    id: str
    tactic_name: str
    tactic_type: str
    brand_id: str
    workspace_id: str
    implementation_date: datetime
    success_rate: float
    effectiveness_level: EffectivenessLevel
    impact_metrics: Dict[str, float]
    cost_benefit_ratio: float
    recommendation_score: float
    created_at: datetime

@dataclass
class ROITracking:
    id: str
    brand_id: str
    workspace_id: str
    investment_amount: float
    investment_type: str
    investment_date: datetime
    current_return: float
    projected_return: float
    roi_percentage: float
    payback_period_days: int
    risk_assessment: str
    confidence_interval: Dict[str, float]
    created_at: datetime

@dataclass
class ImpactPrediction:
    id: str
    brand_id: str
    workspace_id: str
    optimization_type: str
    predicted_impact: Dict[str, float]
    confidence_score: float
    prediction_accuracy: float
    time_horizon_days: int
    risk_factors: List[str]
    success_probability: float
    created_at: datetime
    validation_date: Optional[datetime] = None
    actual_impact: Optional[Dict[str, float]] = None

@dataclass
class PerformanceCorrelation:
    id: str
    brand_id: str
    workspace_id: str
    correlation_type: CorrelationType
    correlation_data: Dict[str, Any]
    statistical_metrics: Dict[str, float]
    insights: List[str]
    recommendations: List[str]
    created_at: datetime
    updated_at: datetime
