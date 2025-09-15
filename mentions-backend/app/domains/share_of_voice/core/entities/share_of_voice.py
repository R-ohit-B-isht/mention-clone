from dataclasses import dataclass
from typing import Dict, List, Optional
from datetime import datetime
from enum import Enum

class TimeFrame(Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"

class MentionContext(Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"
    COMPARISON = "comparison"
    RECOMMENDATION = "recommendation"

@dataclass
class ShareOfVoiceMetrics:
    brand_id: str
    workspace_id: str
    timeframe: TimeFrame
    total_mentions: int
    brand_mentions: int
    competitor_mentions: Dict[str, int]
    share_percentage: float
    market_position: int
    visibility_score: float
    context_breakdown: Dict[MentionContext, int]
    trending_topics: List[str]
    ai_model_breakdown: Dict[str, int]
    calculated_at: datetime
    confidence_score: float

@dataclass
class CompetitorShareData:
    competitor_name: str
    competitor_id: str
    mention_count: int
    share_percentage: float
    growth_rate: float
    key_topics: List[str]
    sentiment_score: float

@dataclass
class ShareOfVoiceAnalysis:
    id: str
    brand_id: str
    workspace_id: str
    timeframe: TimeFrame
    analysis_date: datetime
    total_market_mentions: int
    brand_share_percentage: float
    market_position: int
    competitor_data: List[CompetitorShareData]
    key_insights: List[str]
    growth_opportunities: List[str]
    threat_analysis: List[str]
    recommended_actions: List[str]
    confidence_score: float
