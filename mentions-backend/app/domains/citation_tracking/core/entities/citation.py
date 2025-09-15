from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Dict, Any, Optional
from enum import Enum

class CitationType(Enum):
    URL = "url"
    SOURCE_ATTRIBUTION = "source_attribution"
    ACADEMIC_REFERENCE = "academic_reference"
    NEWS_OUTLET = "news_outlet"
    SOCIAL_MEDIA = "social_media"
    COMPANY_WEBSITE = "company_website"

class CitationQuality(Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    UNKNOWN = "unknown"

@dataclass
class Citation:
    id: str = field(default_factory=lambda: str(__import__('uuid').uuid4()))
    prompt_execution_id: str = ""
    brand_id: str = ""
    workspace_id: str = ""
    
    text: str = ""
    url: Optional[str] = None
    source_name: str = ""
    citation_type: CitationType = CitationType.SOURCE_ATTRIBUTION
    
    context_before: str = ""
    context_after: str = ""
    position_in_response: int = 0
    
    quality_score: float = 0.0
    authority_score: float = 0.0
    relevance_score: float = 0.0
    citation_quality: CitationQuality = CitationQuality.UNKNOWN
    
    domain: Optional[str] = None
    domain_authority: Optional[float] = None
    is_direct_mention: bool = False
    is_clickable: bool = False
    
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
    metadata: Dict[str, Any] = field(default_factory=dict)

@dataclass
class CitationAnalytics:
    brand_id: str
    workspace_id: str
    
    total_citations: int = 0
    unique_sources: int = 0
    average_quality_score: float = 0.0
    average_authority_score: float = 0.0
    
    citation_type_distribution: Dict[str, int] = field(default_factory=dict)
    quality_distribution: Dict[str, int] = field(default_factory=dict)
    
    top_sources: List[Dict[str, Any]] = field(default_factory=list)
    top_domains: List[Dict[str, Any]] = field(default_factory=list)
    
    citation_trends: List[Dict[str, Any]] = field(default_factory=list)
    source_diversity_score: float = 0.0
    
    period_start: datetime = field(default_factory=datetime.utcnow)
    period_end: datetime = field(default_factory=datetime.utcnow)
    
    created_at: datetime = field(default_factory=datetime.utcnow)
