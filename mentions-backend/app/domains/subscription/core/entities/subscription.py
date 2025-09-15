from dataclasses import dataclass
from enum import Enum
from typing import Optional


class PlanType(Enum):
    STARTER = "starter"
    PRO = "pro"
    BUSINESS = "business"
    AGENCY = "agency"


class SubscriptionStatus(Enum):
    ACTIVE = "active"
    CANCELLED = "cancelled"
    PAST_DUE = "past_due"
    TRIALING = "trialing"


@dataclass
class PlanLimits:
    max_prompts: int
    max_responses: int
    max_sites: int
    max_llms: int
    price_monthly: float
    price_yearly: float
    
    def __post_init__(self):
        if self.max_prompts <= 0:
            raise ValueError("Max prompts must be positive")
        if self.price_monthly <= 0:
            raise ValueError("Price must be positive")


@dataclass
class Subscription:
    id: str
    workspace_id: str
    plan_type: PlanType
    status: SubscriptionStatus
    current_period_start: str
    current_period_end: str
    is_yearly: bool = False
    
    def __post_init__(self):
        if not self.id or not self.workspace_id:
            raise ValueError("ID and workspace_id are required")


@dataclass
class UsageMetrics:
    workspace_id: str
    prompts_used: int
    responses_analyzed: int
    sites_tracked: int
    period_start: str
    period_end: str
    
    def __post_init__(self):
        if any(x < 0 for x in [self.prompts_used, self.responses_analyzed, self.sites_tracked]):
            raise ValueError("Usage metrics cannot be negative")
