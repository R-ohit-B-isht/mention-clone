from typing import List, Optional
from app.domains.workspace_management.core.entities.workspace import Workspace, WorkspaceMember, User, UserRole, WorkspaceStatus
from app.shared_kernel.common.database.mongodb_store import MongoDBManager
from app.shared_kernel.common.validation.validators import BusinessRuleValidator
import uuid
import time


class WorkspaceService:
    def __init__(self):
        self.db = MongoDBManager()
        self.workspace_repo = self.db.get_repository("workspaces", Workspace)
        self.member_repo = self.db.get_repository("workspace_members", WorkspaceMember)
        self.user_repo = self.db.get_repository("users", User)
    
    async def create_workspace(self, user_id: str, name: str) -> Workspace:
        BusinessRuleValidator.validate_workspace_name(name)
        
        workspace = Workspace(
            id=str(uuid.uuid4()),
            name=name,
            owner_id=user_id,
            created_at=str(int(time.time()))
        )
        
        saved_workspace = await self.workspace_repo.save(workspace)
        
        await self._add_member(saved_workspace.id, user_id, UserRole.OWNER)
        
        return saved_workspace
    
    async def get_workspace(self, workspace_id: str) -> Optional[Workspace]:
        return await self.workspace_repo.find_by_id(workspace_id)
    
    async def get_user_workspaces(self, user_id: str) -> List[Workspace]:
        user_memberships = await self.member_repo.find_by_condition(
            lambda m: m.user_id == user_id
        )
        
        workspaces = []
        for membership in user_memberships:
            workspace = await self.workspace_repo.find_by_id(membership.workspace_id)
            if workspace and workspace.status == WorkspaceStatus.ACTIVE:
                workspaces.append(workspace)
        
        return workspaces
    
    async def add_member(self, workspace_id: str, user_email: str, role: UserRole) -> WorkspaceMember:
        workspace = await self.get_workspace(workspace_id)
        if not workspace:
            raise ValueError("Workspace not found")
        
        user = await self._find_user_by_email(user_email)
        if not user:
            raise ValueError("User not found")
        
        return await self._add_member(workspace_id, user.id, role)
    
    async def _add_member(self, workspace_id: str, user_id: str, role: UserRole) -> WorkspaceMember:
        member = WorkspaceMember(
            id=str(uuid.uuid4()),
            workspace_id=workspace_id,
            user_id=user_id,
            role=role,
            invited_at=str(int(time.time())),
            joined_at=str(int(time.time()))
        )
        
        return await self.member_repo.save(member)
    
    async def get_all_workspaces(self) -> List[Workspace]:
        """Get all workspaces from the database"""
        return await self.workspace_repo.find_all()
    
    async def _find_user_by_email(self, email: str) -> Optional[User]:
        users = await self.user_repo.find_by_condition(lambda u: u.email == email)
        return users[0] if users else None
