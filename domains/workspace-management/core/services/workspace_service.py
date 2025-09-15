from typing import List, Optional
from ..entities.workspace import Workspace, WorkspaceMember, User, UserRole, WorkspaceStatus
from ...shared_kernel.common.database.in_memory_store import DatabaseManager
from ...shared_kernel.common.validation.validators import BusinessRuleValidator
import uuid
import time


class WorkspaceService:
    def __init__(self):
        self.db = DatabaseManager()
        self.workspace_repo = self.db.get_repository("workspaces")
        self.member_repo = self.db.get_repository("workspace_members")
        self.user_repo = self.db.get_repository("users")
    
    def create_workspace(self, user_id: str, name: str) -> Workspace:
        BusinessRuleValidator.validate_workspace_name(name)
        
        workspace = Workspace(
            id=str(uuid.uuid4()),
            name=name,
            owner_id=user_id,
            created_at=str(int(time.time()))
        )
        
        saved_workspace = self.workspace_repo.save(workspace)
        
        self._add_member(saved_workspace.id, user_id, UserRole.OWNER)
        
        return saved_workspace
    
    def get_workspace(self, workspace_id: str) -> Optional[Workspace]:
        return self.workspace_repo.find_by_id(workspace_id)
    
    def get_user_workspaces(self, user_id: str) -> List[Workspace]:
        user_memberships = self.member_repo.find_by_condition(
            lambda m: m.user_id == user_id
        )
        
        workspaces = []
        for membership in user_memberships:
            workspace = self.workspace_repo.find_by_id(membership.workspace_id)
            if workspace and workspace.status == WorkspaceStatus.ACTIVE:
                workspaces.append(workspace)
        
        return workspaces
    
    def add_member(self, workspace_id: str, user_email: str, role: UserRole) -> WorkspaceMember:
        workspace = self.get_workspace(workspace_id)
        if not workspace:
            raise ValueError("Workspace not found")
        
        user = self._find_user_by_email(user_email)
        if not user:
            raise ValueError("User not found")
        
        return self._add_member(workspace_id, user.id, role)
    
    def _add_member(self, workspace_id: str, user_id: str, role: UserRole) -> WorkspaceMember:
        member = WorkspaceMember(
            id=str(uuid.uuid4()),
            workspace_id=workspace_id,
            user_id=user_id,
            role=role,
            invited_at=str(int(time.time())),
            joined_at=str(int(time.time()))
        )
        
        return self.member_repo.save(member)
    
    def _find_user_by_email(self, email: str) -> Optional[User]:
        users = self.user_repo.find_by_condition(lambda u: u.email == email)
        return users[0] if users else None
