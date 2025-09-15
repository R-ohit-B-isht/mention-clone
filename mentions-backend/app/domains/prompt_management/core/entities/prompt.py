from dataclasses import dataclass
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class PromptCategory(Enum):
    BRAND_AWARENESS = "brand_awareness"
    COMPETITOR_ANALYSIS = "competitor_analysis"
    PRODUCT_COMPARISON = "product_comparison"
    INDUSTRY_INSIGHTS = "industry_insights"
    CUSTOMER_SENTIMENT = "customer_sentiment"
    MARKET_RESEARCH = "market_research"

class PromptStatus(Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    ARCHIVED = "archived"
    TESTING = "testing"

@dataclass
class Prompt:
    id: Optional[str] = None
    title: str = ""
    content: str = ""
    category: PromptCategory = PromptCategory.BRAND_AWARENESS
    status: PromptStatus = PromptStatus.DRAFT
    brand_id: Optional[str] = None
    workspace_id: Optional[str] = None
    tags: List[str] = None
    expected_mentions: List[str] = None
    target_competitors: List[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    effectiveness_score: Optional[float] = None
    execution_count: int = 0
    last_executed_at: Optional[datetime] = None
    metadata: Dict[str, Any] = None

    def __post_init__(self):
        if self.tags is None:
            self.tags = []
        if self.expected_mentions is None:
            self.expected_mentions = []
        if self.target_competitors is None:
            self.target_competitors = []
        if self.metadata is None:
            self.metadata = {}
        if self.created_at is None:
            self.created_at = datetime.utcnow()
        if self.updated_at is None:
            self.updated_at = datetime.utcnow()

@dataclass
class PromptExecution:
    id: Optional[str] = None
    prompt_id: str = ""
    brand_id: str = ""
    workspace_id: str = ""
    ai_model: str = ""
    status: str = "pending"
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    execution_time_ms: Optional[int] = None
    response_text: str = ""
    mentions_found: List[str] = None
    citations_found: List[str] = None
    sentiment_score: Optional[float] = None
    quality_score: Optional[float] = None
    error_message: Optional[str] = None
    metadata: Dict[str, Any] = None

    def __post_init__(self):
        if self.mentions_found is None:
            self.mentions_found = []
        if self.citations_found is None:
            self.citations_found = []
        if self.metadata is None:
            self.metadata = {}
        if self.started_at is None:
            self.started_at = datetime.utcnow()
