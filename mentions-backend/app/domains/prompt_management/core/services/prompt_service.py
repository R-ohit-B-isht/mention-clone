import json
import csv
import uuid
from io import StringIO
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime
import logging
from dataclasses import asdict

from app.domains.prompt_management.core.entities.prompt import Prompt, PromptExecution, PromptCategory, PromptStatus
from app.domains.prompt_management.core.services.prompt_execution_service import PromptExecutionService
from app.shared_kernel.common.database.mongodb_store import MongoDBManager

logger = logging.getLogger(__name__)

class PromptService:
    def __init__(self, execution_service: PromptExecutionService):
        self.db_manager = MongoDBManager()
        self.execution_service = execution_service
        self.prompt_repo = self.db_manager.get_repository("prompts", Prompt)
        self.execution_repo = self.db_manager.get_repository("prompt_executions", dict)
    
    async def create_prompt(self, prompt_data: Dict[str, Any]) -> Prompt:
        """Create a new prompt with validation"""
        prompt = Prompt(**prompt_data)
        
        is_valid, errors = await self.execution_service.validate_prompt(prompt)
        if not is_valid:
            raise ValueError(f"Prompt validation failed: {', '.join(errors)}")
        
        if prompt.category == PromptCategory.BRAND_AWARENESS and prompt.content:
            prompt.category = await self.execution_service.categorize_prompt_with_ai(prompt.content)
        
        prompt.id = str(uuid.uuid4())
        prompt.created_at = datetime.utcnow()
        prompt.updated_at = datetime.utcnow()
        
        saved_prompt = await self.prompt_repo.save(prompt)
        logger.info(f"Created prompt: {saved_prompt.id}")
        return saved_prompt
    
    async def get_prompt(self, prompt_id: str) -> Optional[Prompt]:
        """Get prompt by ID"""
        try:
            return await self.prompt_repo.find_by_id(prompt_id)
        except Exception as e:
            logger.error(f"Error getting prompt {prompt_id}: {e}")
            return None
    
    async def update_prompt(self, prompt_id: str, updates: Dict[str, Any]) -> Optional[Prompt]:
        """Update prompt with validation"""
        existing_prompt = await self.get_prompt(prompt_id)
        if not existing_prompt:
            return None
        
        for key, value in updates.items():
            if hasattr(existing_prompt, key):
                setattr(existing_prompt, key, value)
        
        is_valid, errors = await self.execution_service.validate_prompt(existing_prompt)
        if not is_valid:
            raise ValueError(f"Prompt validation failed: {', '.join(errors)}")
        
        existing_prompt.updated_at = datetime.utcnow()
        
        try:
            updated_prompt = await self.prompt_repo.save(existing_prompt)
            logger.info(f"Updated prompt: {prompt_id}")
            return updated_prompt
        except Exception as e:
            logger.error(f"Error updating prompt {prompt_id}: {e}")
            return None
    
    async def delete_prompt(self, prompt_id: str) -> bool:
        """Soft delete prompt by setting status to archived"""
        prompt = await self.get_prompt(prompt_id)
        if not prompt:
            return False
        
        try:
            prompt.status = PromptStatus.ARCHIVED
            prompt.updated_at = datetime.utcnow()
            await self.prompt_repo.save(prompt)
            logger.info(f"Archived prompt: {prompt_id}")
            return True
        except Exception as e:
            logger.error(f"Error archiving prompt {prompt_id}: {e}")
            return False
    
    async def list_prompts(
        self, 
        workspace_id: str = None, 
        brand_id: Optional[str] = None,
        category: Optional[PromptCategory] = None,
        status: Optional[PromptStatus] = None,
        limit: int = 50,
        offset: int = 0
    ) -> List[Prompt]:
        """List prompts with filtering"""
        try:
            all_prompts = await self.prompt_repo.find_all()
            
            filtered_prompts = []
            for prompt in all_prompts:
                if workspace_id and prompt.workspace_id != workspace_id:
                    continue
                if brand_id and prompt.brand_id != brand_id:
                    continue
                if category and prompt.category != category:
                    continue
                if status and prompt.status != status:
                    continue
                if prompt.status != PromptStatus.ARCHIVED:
                    filtered_prompts.append(prompt)
            
            return filtered_prompts[offset:offset + limit]
        except Exception as e:
            logger.error(f"Error listing prompts: {e}")
            return []
    
    async def search_prompts(self, query: str, workspace_id: str = None) -> List[Prompt]:
        """Search prompts by title and content"""
        try:
            all_prompts = await self.prompt_repo.find_all()
            
            matching_prompts = []
            query_lower = query.lower()
            
            for prompt in all_prompts:
                if workspace_id and prompt.workspace_id != workspace_id:
                    continue
                if prompt.status == PromptStatus.ARCHIVED:
                    continue
                
                if (query_lower in prompt.title.lower() or 
                    query_lower in prompt.content.lower() or
                    any(query_lower in tag.lower() for tag in prompt.tags)):
                    matching_prompts.append(prompt)
            
            return matching_prompts
        except Exception as e:
            logger.error(f"Error searching prompts: {e}")
            return []
    
    async def bulk_import_prompts(self, workspace_id: str, file_content: str, file_type: str) -> Tuple[int, List[str]]:
        """Import prompts from CSV or JSON file"""
        imported_count = 0
        errors = []
        
        try:
            if file_type.lower() == 'csv':
                prompts_data = self._parse_csv_prompts(file_content)
            elif file_type.lower() == 'json':
                prompts_data = self._parse_json_prompts(file_content)
            else:
                raise ValueError(f"Unsupported file type: {file_type}")
            
            for i, prompt_data in enumerate(prompts_data):
                try:
                    prompt = Prompt(
                        title=prompt_data.get('title', f'Imported Prompt {i+1}'),
                        content=prompt_data.get('content', ''),
                        workspace_id=workspace_id,
                        brand_id=prompt_data.get('brand_id'),
                        tags=prompt_data.get('tags', []),
                        expected_mentions=prompt_data.get('expected_mentions', []),
                        target_competitors=prompt_data.get('target_competitors', [])
                    )
                    
                    prompt_dict = asdict(prompt)
                    await self.create_prompt(prompt_dict)
                    imported_count += 1
                    
                except Exception as e:
                    errors.append(f"Row {i+1}: {str(e)}")
                    
        except Exception as e:
            errors.append(f"File parsing error: {str(e)}")
        
        return imported_count, errors
    
    async def bulk_export_prompts(self, workspace_id: str, format_type: str = 'json') -> str:
        """Export prompts to CSV or JSON format"""
        prompts = await self.list_prompts(workspace_id, limit=1000)
        
        if format_type.lower() == 'csv':
            return self._export_prompts_csv(prompts)
        elif format_type.lower() == 'json':
            return self._export_prompts_json(prompts)
        else:
            raise ValueError(f"Unsupported export format: {format_type}")
    
    async def get_prompt_performance(self, prompt_id: str) -> Dict[str, Any]:
        """Get performance metrics for a prompt"""
        prompt = await self.get_prompt(prompt_id)
        if not prompt:
            return {}
        
        try:
            all_executions = await self.execution_repo.find_all()
            executions = [e for e in all_executions if e.get("prompt_id") == prompt_id]
            
            if not executions:
                return {
                    "total_executions": 0,
                    "success_rate": 0.0,
                    "average_execution_time": 0,
                    "effectiveness_score": 0.0,
                    "average_quality_score": 0.0
                }
            
            successful_executions = [e for e in executions if e.get("status") == "completed"]
            total_executions = len(executions)
            success_rate = len(successful_executions) / total_executions if total_executions > 0 else 0
            
            if successful_executions:
                avg_time = sum(e.get("execution_time_ms", 0) for e in successful_executions) / len(successful_executions)
                avg_quality = sum(e.get("quality_score", 0) for e in successful_executions) / len(successful_executions)
            else:
                avg_time = 0
                avg_quality = 0
            
            execution_objects = [PromptExecution(**e) for e in executions]
            effectiveness_score = await self.execution_service.calculate_effectiveness_score(prompt, execution_objects)
            
            return {
                "total_executions": total_executions,
                "success_rate": success_rate,
                "average_execution_time": avg_time,
                "effectiveness_score": effectiveness_score,
                "average_quality_score": avg_quality
            }
        except Exception as e:
            logger.error(f"Error getting prompt performance {prompt_id}: {e}")
            return {}
    
    def _dict_to_prompt(self, data: Dict[str, Any]) -> Prompt:
        """Convert dictionary to Prompt object"""
        if 'category' in data:
            data['category'] = PromptCategory(data['category'])
        if 'status' in data:
            data['status'] = PromptStatus(data['status'])
        
        if '_id' in data:
            data['id'] = str(data['_id'])
            del data['_id']
        
        return Prompt(**data)
    
    def _parse_csv_prompts(self, csv_content: str) -> List[Dict[str, Any]]:
        """Parse CSV content to prompt data"""
        prompts = []
        csv_reader = csv.DictReader(StringIO(csv_content))
        
        for row in csv_reader:
            prompt_data = {
                'title': row.get('title', ''),
                'content': row.get('content', ''),
                'brand_id': row.get('brand_id'),
                'tags': row.get('tags', '').split(',') if row.get('tags') else [],
                'expected_mentions': row.get('expected_mentions', '').split(',') if row.get('expected_mentions') else [],
                'target_competitors': row.get('target_competitors', '').split(',') if row.get('target_competitors') else []
            }
            prompts.append(prompt_data)
        
        return prompts
    
    def _parse_json_prompts(self, json_content: str) -> List[Dict[str, Any]]:
        """Parse JSON content to prompt data"""
        data = json.loads(json_content)
        
        if isinstance(data, list):
            return data
        elif isinstance(data, dict) and 'prompts' in data:
            return data['prompts']
        else:
            raise ValueError("Invalid JSON format. Expected array of prompts or object with 'prompts' key.")
    
    def _export_prompts_csv(self, prompts: List[Prompt]) -> str:
        """Export prompts to CSV format"""
        output = StringIO()
        fieldnames = ['title', 'content', 'category', 'status', 'brand_id', 'tags', 'expected_mentions', 'target_competitors', 'effectiveness_score', 'execution_count']
        
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        
        for prompt in prompts:
            writer.writerow({
                'title': prompt.title,
                'content': prompt.content,
                'category': prompt.category.value,
                'status': prompt.status.value,
                'brand_id': prompt.brand_id,
                'tags': ','.join(prompt.tags),
                'expected_mentions': ','.join(prompt.expected_mentions),
                'target_competitors': ','.join(prompt.target_competitors),
                'effectiveness_score': prompt.effectiveness_score,
                'execution_count': prompt.execution_count
            })
        
        return output.getvalue()
    
    def _export_prompts_json(self, prompts: List[Prompt]) -> str:
        """Export prompts to JSON format"""
        prompts_data = []
        
        for prompt in prompts:
            prompt_dict = asdict(prompt)
            prompt_dict['category'] = prompt.category.value
            prompt_dict['status'] = prompt.status.value
            if prompt_dict.get('created_at'):
                prompt_dict['created_at'] = prompt_dict['created_at'].isoformat()
            if prompt_dict.get('updated_at'):
                prompt_dict['updated_at'] = prompt_dict['updated_at'].isoformat()
            if prompt_dict.get('last_executed_at'):
                prompt_dict['last_executed_at'] = prompt_dict['last_executed_at'].isoformat()
            
            prompts_data.append(prompt_dict)
        
        return json.dumps({"prompts": prompts_data}, indent=2)
