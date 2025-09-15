from dataclasses import dataclass
from enum import Enum
from typing import List, Optional


class SentimentType(Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"


class MentionPosition(Enum):
    FIRST = "first"
    SECOND = "second"
    THIRD = "third"
    OTHER = "other"
    NOT_MENTIONED = "not_mentioned"


@dataclass
class Mention:
    id: str
    brand_name: str
    ai_response_id: str
    position: MentionPosition
    sentiment: SentimentType
    context: str
    confidence_score: float
    brand_id: str = "default-brand-id"
    created_at: str = ""
    
    def __post_init__(self):
        if self.created_at is None:
            import time
            self.created_at = str(int(time.time()))
        if not (0.0 <= self.confidence_score <= 1.0):
            raise ValueError("Confidence score must be between 0 and 1")
        if len(self.context) > 500:
            raise ValueError("Context too long")


@dataclass
class BrandMentionSummary:
    brand_name: str
    total_mentions: int
    positive_mentions: int
    neutral_mentions: int
    negative_mentions: int
    average_position: float
    visibility_score: float
    
    def __post_init__(self):
        total = self.positive_mentions + self.neutral_mentions + self.negative_mentions
        if total != self.total_mentions:
            raise ValueError("Mention counts don't match total")
