from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import sys
import os

from app.domains.workspace_management.core.entities.workspace import Workspace, User, UserRole
from app.domains.workspace_management.core.services.workspace_service import WorkspaceService
from app.shared_kernel.common.database.mongodb_store import MongoDBManager

router = APIRouter(prefix="/api/workspaces", tags=["Workspaces"])

workspace_service = WorkspaceService()
db = MongoDBManager()


class CreateWorkspaceRequest(BaseModel):
    name: str
    user_email: str


class WorkspaceResponse(BaseModel):
    id: str
    name: str
    owner_id: str
    status: str
    created_at: str


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    avatar_url: Optional[str] = None


@router.post("/", response_model=WorkspaceResponse)
async def create_workspace(request: CreateWorkspaceRequest):
    """Create a new workspace"""
    try:
        user_repo = db.get_repository("users", User)
        existing_users = await user_repo.find_by_condition(lambda u: u.email == request.user_email)
        
        if existing_users:
            user = existing_users[0]
        else:
            user = User(
                id="",
                email=request.user_email,
                name=request.user_email.split("@")[0]
            )
            user = await user_repo.save(user)
        
        workspace = await workspace_service.create_workspace(user.id, request.name)
        
        return WorkspaceResponse(
            id=workspace.id,
            name=workspace.name,
            owner_id=workspace.owner_id,
            status=workspace.status.value,
            created_at=workspace.created_at
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/user/{user_email}", response_model=List[WorkspaceResponse])
async def get_user_workspaces(user_email: str):
    """Get all workspaces for a user"""
    try:
        user_repo = db.get_repository("users", User)
        users = await user_repo.find_by_condition(lambda u: u.email == user_email)
        
        if not users:
            return []
        
        user = users[0]
        workspaces = await workspace_service.get_user_workspaces(user.id)
        
        return [WorkspaceResponse(
            id=w.id,
            name=w.name,
            owner_id=w.owner_id,
            status=w.status.value,
            created_at=w.created_at
        ) for w in workspaces]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/")
async def get_workspaces():
    """Get all workspaces"""
    try:
        workspaces = await workspace_service.get_all_workspaces()
        
        if not workspaces:
            return []
        
        workspace_data = []
        for i, ws in enumerate(workspaces):
            workspace_data.append({
                "id": ws.id,
                "name": ws.name,
                "members": 1,
                "status": "active",
                "mentions": 0,
                "growth": 0
            })
        
        return workspace_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting workspaces: {str(e)}")


@router.get("/activity")
async def get_workspace_activity():
    """Get recent workspace activity"""
    try:
        workspaces = await workspace_service.get_all_workspaces()
        response_repo = db.get_repository("ai_responses", dict)
        ai_responses = await response_repo.find_all()
        
        if not workspaces and not ai_responses:
            return []
        
        activities = []
        
        return activities
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting activity: {str(e)}")


@router.get("/{workspace_id}", response_model=WorkspaceResponse)
async def get_workspace(workspace_id: str):
    """Get workspace details"""
    workspace = await workspace_service.get_workspace(workspace_id)
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    
    return WorkspaceResponse(
        id=workspace.id,
        name=workspace.name,
        owner_id=workspace.owner_id,
        status=workspace.status.value,
        created_at=workspace.created_at
    )
