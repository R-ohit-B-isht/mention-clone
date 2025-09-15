from dataclasses import dataclass
from enum import Enum
from typing import List, Optional
import uuid


class WorkspaceStatus(Enum):
    ACTIVE = "active"
    SUSPENDED = "suspended"
    DELETED = "deleted"


class UserRole(Enum):
    OWNER = "owner"
    ADMIN = "admin"
    MEMBER = "member"
    VIEWER = "viewer"


@dataclass
class Workspace:
    id: str
    name: str
    owner_id: str
    status: WorkspaceStatus = WorkspaceStatus.ACTIVE
    created_at: str = ""
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())
        if len(self.name) > 100:
            raise ValueError("Workspace name too long")
        if not self.name.strip():
            raise ValueError("Workspace name cannot be empty")


@dataclass
class WorkspaceMember:
    id: str
    workspace_id: str
    user_id: str
    role: UserRole
    invited_at: str
    joined_at: Optional[str] = None
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())


@dataclass
class User:
    id: str
    email: str
    name: str
    avatar_url: Optional[str] = None
    created_at: str = ""
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())
        if "@" not in self.email:
            raise ValueError("Invalid email format")
        if len(self.name) > 100:
            raise ValueError("Name too long")
