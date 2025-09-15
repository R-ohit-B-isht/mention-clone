from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
import logging
import uuid

from app.domains.prompt_management.core.entities.prompt import Prompt, PromptCategory, PromptStatus
from app.domains.prompt_management.core.services.prompt_service import PromptService
from app.domains.prompt_management.core.services.prompt_execution_service import PromptExecutionService
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.shared_kernel.common.database.mongodb_store import MongoDBStore

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/prompts", tags=["prompts"], redirect_slashes=False)

class PromptCreateRequest(BaseModel):
    title: str
    content: str
    category: Optional[str] = None
    brand_id: Optional[str] = None
    workspace_id: Optional[str] = None
    tags: Optional[List[str]] = None
    expected_mentions: Optional[List[str]] = None
    target_competitors: Optional[List[str]] = None

class PromptUpdateRequest(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None

class PromptExecuteRequest(BaseModel):
    models: List[str]
    brand_name: Optional[str] = None

class BatchExecuteRequest(BaseModel):
    prompt_ids: List[str]
    models: List[str]
    brand_name: Optional[str] = None

async def get_prompt_service() -> PromptService:
    ai_client_service = AIClientService()
    execution_service = PromptExecutionService(ai_client_service)
    return PromptService(execution_service)

async def get_execution_service() -> PromptExecutionService:
    ai_client_service = AIClientService()
    return PromptExecutionService(ai_client_service)


@router.post("/", response_model=Dict[str, Any])
async def create_prompt(
    request: PromptCreateRequest,
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Create a new prompt"""
    try:
        category = PromptCategory.BRAND_AWARENESS
        if request.category:
            try:
                category = PromptCategory(request.category)
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid category: {request.category}")
        
        prompt_data = {
            "title": request.title,
            "content": request.content,
            "category": category,
            "brand_id": request.brand_id,
            "workspace_id": request.workspace_id,
            "tags": request.tags,
            "expected_mentions": request.expected_mentions,
            "target_competitors": request.target_competitors
        }
        
        created_prompt = await prompt_service.create_prompt(prompt_data)
        
        return {
            "id": created_prompt.id,
            "title": created_prompt.title,
            "category": created_prompt.category.value,
            "status": created_prompt.status.value,
            "created_at": created_prompt.created_at.isoformat(),
            "message": "Prompt created successfully"
        }
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating prompt: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/executions", response_model=Dict[str, Any])
async def get_all_executions(
    workspace_id: Optional[str] = None,
    limit: int = 50,
    offset: int = 0
):
    """Get all prompt executions"""
    try:
        execution_service = await get_execution_service()
        all_executions = await execution_service.execution_repo.find_all()
        
        # Filter by workspace_id if provided
        if workspace_id:
            filtered_executions = [e for e in all_executions if e.get("workspace_id") == workspace_id]
        else:
            filtered_executions = all_executions
        
        def get_sort_key(execution):
            started_at = execution.get("started_at", "")
            if isinstance(started_at, str):
                return started_at
            elif hasattr(started_at, 'isoformat'):
                return started_at.isoformat()
            else:
                return str(started_at)
        
        sorted_executions = sorted(filtered_executions, key=get_sort_key, reverse=True)
        executions = sorted_executions[offset:offset + limit]
        
        return {
            "executions": executions,
            "total": len(executions),
            "limit": limit,
            "offset": offset,
            "message": f"Found {len(executions)} executions",
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting executions: {e}")
        import traceback
        traceback.print_exc()
        return {
            "executions": [],
            "total": 0,
            "limit": limit,
            "offset": offset,
            "message": f"Error: {str(e)}",
            "status": "error"
        }

@router.get("/{prompt_id}", response_model=Dict[str, Any])
async def get_prompt(
    prompt_id: str,
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Get prompt by ID"""
    try:
        prompt = await prompt_service.get_prompt(prompt_id)
        if not prompt:
            raise HTTPException(status_code=404, detail="Prompt not found")
        
        return {
            "id": prompt.id,
            "title": prompt.title,
            "content": prompt.content,
            "category": prompt.category.value,
            "status": prompt.status.value,
            "brand_id": prompt.brand_id,
            "workspace_id": prompt.workspace_id,
            "tags": prompt.tags,
            "expected_mentions": prompt.expected_mentions,
            "target_competitors": prompt.target_competitors,
            "effectiveness_score": prompt.effectiveness_score,
            "execution_count": prompt.execution_count,
            "created_at": prompt.created_at.isoformat() if prompt.created_at else None,
            "updated_at": prompt.updated_at.isoformat() if prompt.updated_at else None,
            "last_executed_at": prompt.last_executed_at.isoformat() if prompt.last_executed_at else None
        }
        
    except Exception as e:
        logger.error(f"Error getting prompt: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.put("/{prompt_id}", response_model=Dict[str, Any])
async def update_prompt(
    prompt_id: str,
    request: PromptUpdateRequest,
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Update prompt"""
    try:
        updates = {}
        
        if request.title is not None:
            updates["title"] = request.title
        if request.content is not None:
            updates["content"] = request.content
        if request.category is not None:
            try:
                updates["category"] = PromptCategory(request.category)
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid category: {request.category}")
        if request.status is not None:
            try:
                updates["status"] = PromptStatus(request.status)
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid status: {request.status}")
        if request.tags is not None:
            updates["tags"] = request.tags
        if request.expected_mentions is not None:
            updates["expected_mentions"] = request.expected_mentions
        if request.target_competitors is not None:
            updates["target_competitors"] = request.target_competitors
        
        updated_prompt = await prompt_service.update_prompt(prompt_id, updates)
        if not updated_prompt:
            raise HTTPException(status_code=404, detail="Prompt not found")
        
        return {
            "id": updated_prompt.id,
            "title": updated_prompt.title,
            "category": updated_prompt.category.value,
            "status": updated_prompt.status.value,
            "updated_at": updated_prompt.updated_at.isoformat(),
            "message": "Prompt updated successfully"
        }
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating prompt: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.delete("/{prompt_id}")
async def delete_prompt(
    prompt_id: str,
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Delete prompt"""
    try:
        success = await prompt_service.delete_prompt(prompt_id)
        if not success:
            raise HTTPException(status_code=404, detail="Prompt not found")
        
        return {"message": "Prompt deleted successfully"}
        
    except Exception as e:
        logger.error(f"Error deleting prompt: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/", response_model=Dict[str, Any])
async def list_prompts(
    workspace_id: str = None,
    brand_id: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """List prompts with filtering"""
    try:
        category_enum = None
        if category:
            try:
                category_enum = PromptCategory(category)
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid category: {category}")
        
        status_enum = None
        if status:
            try:
                status_enum = PromptStatus(status)
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid status: {status}")
        
        prompts = await prompt_service.list_prompts(
            workspace_id=workspace_id,
            brand_id=brand_id,
            category=category_enum,
            status=status_enum,
            limit=limit,
            offset=offset
        )
        
        prompts_data = []
        for prompt in prompts:
            prompts_data.append({
                "id": prompt.id,
                "title": prompt.title,
                "content": prompt.content[:200] + "..." if len(prompt.content) > 200 else prompt.content,
                "category": prompt.category.value,
                "status": prompt.status.value,
                "brand_id": prompt.brand_id,
                "tags": prompt.tags,
                "effectiveness_score": prompt.effectiveness_score,
                "execution_count": prompt.execution_count,
                "created_at": prompt.created_at.isoformat() if prompt.created_at else None,
                "updated_at": prompt.updated_at.isoformat() if prompt.updated_at else None
            })
        
        return {
            "prompts": prompts_data,
            "total": len(prompts_data),
            "limit": limit,
            "offset": offset
        }
        
    except Exception as e:
        logger.error(f"Error listing prompts: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/search", response_model=Dict[str, Any])
async def search_prompts(
    query: str,
    workspace_id: str = None,
    limit: int = 20,
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Search prompts"""
    try:
        prompts = await prompt_service.search_prompts(query, workspace_id)
        
        prompts_data = []
        for prompt in prompts:
            prompts_data.append({
                "id": prompt.id,
                "title": prompt.title,
                "content": prompt.content[:200] + "..." if len(prompt.content) > 200 else prompt.content,
                "category": prompt.category.value,
                "status": prompt.status.value,
                "tags": prompt.tags,
                "effectiveness_score": prompt.effectiveness_score
            })
        
        return {
            "prompts": prompts_data,
            "query": query,
            "total": len(prompts_data)
        }
        
    except Exception as e:
        logger.error(f"Error searching prompts: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/{prompt_id}/execute", response_model=Dict[str, Any])
async def execute_prompt(
    prompt_id: str,
    request: PromptExecuteRequest,
    prompt_service: PromptService = Depends(get_prompt_service),
    execution_service: PromptExecutionService = Depends(get_execution_service)
):
    """Execute a prompt on specified AI models"""
    try:
        prompt = await prompt_service.get_prompt(prompt_id)
        if not prompt:
            raise HTTPException(status_code=404, detail="Prompt not found")
        
        executions = await execution_service.execute_prompt_batch(
            prompt, request.models, request.brand_name
        )
        
        execution_results = []
        for execution in executions:
            execution_dict = {
                "prompt_id": execution.prompt_id,
                "brand_id": execution.brand_id,
                "workspace_id": execution.workspace_id,
                "ai_model": execution.ai_model,
                "status": execution.status,
                "started_at": execution.started_at,
                "completed_at": execution.completed_at,
                "execution_time_ms": execution.execution_time_ms,
                "response_text": execution.response_text,
                "mentions_found": execution.mentions_found,
                "citations_found": execution.citations_found,
                "sentiment_score": execution.sentiment_score,
                "quality_score": execution.quality_score,
                "error_message": execution.error_message,
                "metadata": execution.metadata
            }
            
            execution_service = await get_execution_service()
            execution_dict["id"] = str(uuid.uuid4())
            await execution_service.execution_repo.save(execution_dict)
            execution.id = execution_dict["id"]
            
            execution_results.append({
                "id": execution.id,
                "ai_model": execution.ai_model,
                "status": execution.status,
                "execution_time_ms": execution.execution_time_ms,
                "mentions_found": execution.mentions_found,
                "citations_found": execution.citations_found,
                "sentiment_score": execution.sentiment_score,
                "quality_score": execution.quality_score,
                "error_message": execution.error_message
            })
        
        await prompt_service.update_prompt(prompt_id, {
            "execution_count": prompt.execution_count + len(executions),
            "last_executed_at": max(e.completed_at for e in executions if e.completed_at)
        })
        
        return {
            "prompt_id": prompt_id,
            "executions": execution_results,
            "total_executions": len(execution_results),
            "successful_executions": len([e for e in executions if e.status == "completed"]),
            "message": "Prompt execution completed"
        }
        
    except Exception as e:
        logger.error(f"Error executing prompt: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/batch-execute", response_model=Dict[str, Any])
async def batch_execute_prompts(
    request: BatchExecuteRequest,
    prompt_service: PromptService = Depends(get_prompt_service),
    execution_service: PromptExecutionService = Depends(get_execution_service)
):
    """Execute multiple prompts on specified AI models"""
    try:
        all_executions = []
        execution_summary = {}
        
        for prompt_id in request.prompt_ids:
            prompt = await prompt_service.get_prompt(prompt_id)
            if not prompt:
                execution_summary[prompt_id] = {"error": "Prompt not found"}
                continue
            
            executions = await execution_service.execute_prompt_batch(
                prompt, request.models, request.brand_name
            )
            
            for execution in executions:
                execution_dict = {
                    "prompt_id": execution.prompt_id,
                    "brand_id": execution.brand_id,
                    "workspace_id": execution.workspace_id,
                    "ai_model": execution.ai_model,
                    "status": execution.status,
                    "started_at": execution.started_at,
                    "completed_at": execution.completed_at,
                    "execution_time_ms": execution.execution_time_ms,
                    "response_text": execution.response_text,
                    "mentions_found": execution.mentions_found,
                    "citations_found": execution.citations_found,
                    "sentiment_score": execution.sentiment_score,
                    "quality_score": execution.quality_score,
                    "error_message": execution.error_message,
                    "metadata": execution.metadata
                }
                
                execution_service = await get_execution_service()
                execution_dict["id"] = str(uuid.uuid4())
                await execution_service.execution_repo.save(execution_dict)
            
            all_executions.extend(executions)
            execution_summary[prompt_id] = {
                "total": len(executions),
                "successful": len([e for e in executions if e.status == "completed"]),
                "failed": len([e for e in executions if e.status == "failed"])
            }
            
            await prompt_service.update_prompt(prompt_id, {
                "execution_count": prompt.execution_count + len(executions),
                "last_executed_at": max(e.completed_at for e in executions if e.completed_at)
            })
        
        return {
            "total_prompts": len(request.prompt_ids),
            "total_executions": len(all_executions),
            "successful_executions": len([e for e in all_executions if e.status == "completed"]),
            "execution_summary": execution_summary,
            "message": "Batch execution completed"
        }
        
    except Exception as e:
        logger.error(f"Error in batch execution: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/import", response_model=Dict[str, Any])
async def import_prompts(
    workspace_id: str = Form(...),
    file: UploadFile = File(...),
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Import prompts from CSV or JSON file"""
    try:
        if not file.filename.endswith(('.csv', '.json')):
            raise HTTPException(status_code=400, detail="Only CSV and JSON files are supported")
        
        content = await file.read()
        file_content = content.decode('utf-8')
        file_type = file.filename.split('.')[-1]
        
        imported_count, errors = await prompt_service.bulk_import_prompts(
            workspace_id, file_content, file_type
        )
        
        return {
            "imported_count": imported_count,
            "errors": errors,
            "message": f"Successfully imported {imported_count} prompts"
        }
        
    except Exception as e:
        logger.error(f"Error importing prompts: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/export/{workspace_id}")
async def export_prompts(
    workspace_id: str,
    format: str = "json",
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Export prompts to CSV or JSON format"""
    try:
        if format not in ['csv', 'json']:
            raise HTTPException(status_code=400, detail="Format must be 'csv' or 'json'")
        
        export_content = await prompt_service.bulk_export_prompts(workspace_id, format)
        
        filename = f"prompts_export.{format}"
        media_type = "application/json" if format == "json" else "text/csv"
        
        from fastapi.responses import Response
        return Response(
            content=export_content,
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        logger.error(f"Error exporting prompts: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{prompt_id}/performance", response_model=Dict[str, Any])
async def get_prompt_performance(
    prompt_id: str,
    prompt_service: PromptService = Depends(get_prompt_service)
):
    """Get performance metrics for a prompt"""
    try:
        performance = await prompt_service.get_prompt_performance(prompt_id)
        return performance
        
    except Exception as e:
        logger.error(f"Error getting prompt performance: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")





@router.get("/{prompt_id}/executions", response_model=Dict[str, Any])
async def get_prompt_executions(
    prompt_id: str,
    limit: int = 20,
    offset: int = 0
):
    """Get execution history for a prompt"""
    try:
        execution_service = await get_execution_service()
        all_executions = await execution_service.execution_repo.find_all()
        filtered_executions = [e for e in all_executions if e.get("prompt_id") == prompt_id]
        
        sorted_executions = sorted(filtered_executions, key=lambda x: x.get("started_at", ""), reverse=True)
        executions = sorted_executions[offset:offset + limit]
        
        execution_data = []
        for execution in executions:
            execution_data.append({
                "id": execution.get("id", str(uuid.uuid4())),
                "ai_model": execution.get("ai_model"),
                "status": execution.get("status"),
                "started_at": execution.get("started_at"),
                "completed_at": execution.get("completed_at"),
                "execution_time_ms": execution.get("execution_time_ms"),
                "mentions_found": execution.get("mentions_found", []),
                "citations_found": execution.get("citations_found", []),
                "sentiment_score": execution.get("sentiment_score"),
                "quality_score": execution.get("quality_score"),
                "error_message": execution.get("error_message")
            })
        
        return {
            "executions": execution_data,
            "total": len(execution_data),
            "limit": limit,
            "offset": offset
        }
        
    except Exception as e:
        logger.error(f"Error getting prompt executions: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
