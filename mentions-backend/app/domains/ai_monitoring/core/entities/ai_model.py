from enum import Enum
from dataclasses import dataclass
from typing import Optional


class AIModelType(Enum):
    CHATGPT = "chatgpt"
    CLAUDE = "claude"
    GEMINI = "gemini"
    PERPLEXITY = "perplexity"
    GROK = "grok"
    DEEPSEEK = "deepseek"
    META_AI = "meta_ai"
    GOOGLE_OVERVIEW = "google_overview"


@dataclass
class AIModel:
    id: str
    name: str
    type: AIModelType
    api_endpoint: str
    is_active: bool = True
    rate_limit: int = 60
    cost_per_query: float = 0.0
    
    def __post_init__(self):
        if len(self.name) > 100:
            raise ValueError("Model name too long")
        if self.rate_limit <= 0:
            raise ValueError("Rate limit must be positive")


@dataclass
class AIResponse:
    id: str
    model_id: str
    prompt: str
    response_text: str
    timestamp: str
    processing_time_ms: int
    tokens_used: Optional[int] = None
    
    def __post_init__(self):
        if not self.response_text.strip():
            raise ValueError("Response text cannot be empty")
        if self.processing_time_ms < 0:
            raise ValueError("Processing time cannot be negative")
