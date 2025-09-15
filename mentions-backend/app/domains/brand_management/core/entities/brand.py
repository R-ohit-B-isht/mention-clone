from dataclasses import dataclass
from enum import Enum
from typing import List, Optional
import uuid
import time


class BrandStatus(Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    DELETED = "deleted"


@dataclass
class Brand:
    id: str
    name: str
    workspace_id: str
    industry: str
    competitors: List[str]
    monitoring_goals: List[str]
    keywords: List[str]
    status: BrandStatus = BrandStatus.ACTIVE
    created_at: str = ""
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())
        if not self.created_at:
            self.created_at = str(int(time.time()))
        if not self.name.strip():
            raise ValueError("Brand name cannot be empty")
        if len(self.name) > 100:
            raise ValueError("Brand name too long")
        if not self.workspace_id:
            raise ValueError("Workspace ID is required")
        if not self.industry.strip():
            raise ValueError("Industry is required")
        if not self.keywords:
            self.keywords = [self.name.lower()]
