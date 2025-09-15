from typing import List, Dict
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '../../../..'))

from domains.analytics.core.entities.metrics import VisibilityMetrics, CompetitorMetrics, TrendData, MetricType
from domains.ai_monitoring.core.entities.mention import Mention, SentimentType, MentionPosition
from shared_kernel.common.database.in_memory_store import DatabaseManager
import time


class AnalyticsService:
    def __init__(self):
        self.db = DatabaseManager()
        self.mention_repo = self.db.get_repository("mentions")
    
    def get_visibility_metrics(self, workspace_id: str, brand_name: str, days: int = 30) -> VisibilityMetrics:
        mentions = self._get_brand_mentions(workspace_id, brand_name, days)
        
        if not mentions:
            return self._create_empty_metrics(workspace_id, brand_name, days)
        
        sentiment_breakdown = self._calculate_sentiment_breakdown(mentions)
        visibility_score = self._calculate_visibility_score(mentions)
        average_position = self._calculate_average_position(mentions)
        
        return VisibilityMetrics(
            workspace_id=workspace_id,
            brand_name=brand_name,
            total_mentions=len(mentions),
            visibility_score=visibility_score,
            average_position=average_position,
            sentiment_breakdown=sentiment_breakdown,
            period_start=str(int(time.time()) - (days * 24 * 3600)),
            period_end=str(int(time.time()))
        )
    
    def get_competitor_comparison(self, workspace_id: str, brand_name: str, competitor_name: str) -> CompetitorMetrics:
        brand_mentions = self._get_brand_mentions(workspace_id, brand_name, 30)
        competitor_mentions = self._get_brand_mentions(workspace_id, competitor_name, 30)
        
        brand_visibility = self._calculate_visibility_score(brand_mentions)
        competitor_visibility = self._calculate_visibility_score(competitor_mentions)
        
        total_mentions = len(brand_mentions) + len(competitor_mentions)
        market_share = (len(brand_mentions) / total_mentions * 100) if total_mentions > 0 else 0
        
        return CompetitorMetrics(
            brand_name=brand_name,
            competitor_name=competitor_name,
            brand_mentions=len(brand_mentions),
            competitor_mentions=len(competitor_mentions),
            brand_visibility=brand_visibility,
            competitor_visibility=competitor_visibility,
            market_share_percentage=market_share
        )
    
    def _get_brand_mentions(self, workspace_id: str, brand_name: str, days: int) -> List[Mention]:
        cutoff_time = int(time.time()) - (days * 24 * 3600)
        
        return self.mention_repo.find_by_condition(
            lambda m: m.brand_name.lower() == brand_name.lower() and 
                     int(m.ai_response_id) > cutoff_time  # Simplified time check
        )
    
    def _calculate_sentiment_breakdown(self, mentions: List[Mention]) -> Dict[str, int]:
        breakdown = {"positive": 0, "neutral": 0, "negative": 0}
        
        for mention in mentions:
            breakdown[mention.sentiment.value] += 1
        
        return breakdown
    
    def _calculate_visibility_score(self, mentions: List[Mention]) -> float:
        if not mentions:
            return 0.0
        
        position_scores = {
            MentionPosition.FIRST: 100,
            MentionPosition.SECOND: 75,
            MentionPosition.THIRD: 50,
            MentionPosition.OTHER: 25,
            MentionPosition.NOT_MENTIONED: 0
        }
        
        total_score = sum(position_scores.get(m.position, 0) for m in mentions)
        return min(100.0, total_score / len(mentions))
    
    def _calculate_average_position(self, mentions: List[Mention]) -> float:
        position_values = {
            MentionPosition.FIRST: 1,
            MentionPosition.SECOND: 2,
            MentionPosition.THIRD: 3,
            MentionPosition.OTHER: 4,
            MentionPosition.NOT_MENTIONED: 5
        }
        
        if not mentions:
            return 5.0
        
        total = sum(position_values.get(m.position, 5) for m in mentions)
        return total / len(mentions)
    
    def _create_empty_metrics(self, workspace_id: str, brand_name: str, days: int) -> VisibilityMetrics:
        return VisibilityMetrics(
            workspace_id=workspace_id,
            brand_name=brand_name,
            total_mentions=0,
            visibility_score=0.0,
            average_position=5.0,
            sentiment_breakdown={"positive": 0, "neutral": 0, "negative": 0},
            period_start=str(int(time.time()) - (days * 24 * 3600)),
            period_end=str(int(time.time()))
        )
