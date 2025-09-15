from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Dict, Any, Optional
from enum import Enum

class CompetitorPosition(Enum):
    LEADER = "leader"
    CHALLENGER = "challenger"
    FOLLOWER = "follower"
    NICHE = "niche"

class ShareOfVoiceCategory(Enum):
    DOMINANT = "dominant"  # >50%
    STRONG = "strong"      # 25-50%
    MODERATE = "moderate"  # 10-25%
    WEAK = "weak"         # 5-10%
    MINIMAL = "minimal"   # <5%

@dataclass
class CompetitorMention:
    competitor_name: str
    mention_count: int
    mention_quality: float
    sentiment_score: float
    context_snippets: List[str] = field(default_factory=list)
    ai_model: str = ""
    query_used: str = ""

@dataclass
class ShareOfVoiceResult:
    brand_name: str
    competitor_name: str
    brand_mentions: int
    competitor_mentions: int
    total_mentions: int
    share_percentage: float
    confidence_score: float
    ai_model: str
    query_category: str
    
@dataclass
class CompetitiveAnalysis:
    id: str = field(default_factory=lambda: str(__import__('uuid').uuid4()))
    brand_id: str = ""
    workspace_id: str = ""
    
    query_prompt: str = ""
    query_category: str = ""
    ai_models_used: List[str] = field(default_factory=list)
    
    competitors_analyzed: List[str] = field(default_factory=list)
    competitor_mentions: List[CompetitorMention] = field(default_factory=list)
    
    share_of_voice_results: List[ShareOfVoiceResult] = field(default_factory=list)
    brand_share_percentage: float = 0.0
    brand_position: CompetitorPosition = CompetitorPosition.FOLLOWER
    share_category: ShareOfVoiceCategory = ShareOfVoiceCategory.MINIMAL
    
    competitive_insights: List[str] = field(default_factory=list)
    positioning_recommendations: List[str] = field(default_factory=list)
    content_gap_opportunities: List[str] = field(default_factory=list)
    
    total_queries_executed: int = 0
    average_response_time: float = 0.0
    confidence_score: float = 0.0
    
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
    metadata: Dict[str, Any] = field(default_factory=dict)

@dataclass
class CompetitiveAnalyticsReport:
    brand_id: str
    workspace_id: str
    
    total_analyses: int = 0
    average_brand_share: float = 0.0
    brand_position_trend: str = ""
    
    top_competitors: List[Dict[str, Any]] = field(default_factory=list)
    competitor_trends: List[Dict[str, Any]] = field(default_factory=list)
    market_share_distribution: Dict[str, float] = field(default_factory=dict)
    
    share_of_voice_history: List[Dict[str, Any]] = field(default_factory=list)
    positioning_changes: List[Dict[str, Any]] = field(default_factory=list)
    
    strategic_recommendations: List[str] = field(default_factory=list)
    content_opportunities: List[str] = field(default_factory=list)
    competitive_threats: List[str] = field(default_factory=list)
    
    period_start: datetime = field(default_factory=datetime.utcnow)
    period_end: datetime = field(default_factory=datetime.utcnow)
    
    created_at: datetime = field(default_factory=datetime.utcnow)
