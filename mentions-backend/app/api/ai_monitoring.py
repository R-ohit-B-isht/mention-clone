from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import sys
import os

from app.domains.ai_monitoring.core.entities.ai_model import AIModel, AIModelType, AIResponse
from app.domains.ai_monitoring.core.entities.mention import Mention, SentimentType, MentionPosition
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService, MockAIClient, OpenAIClient
from app.domains.ai_monitoring.core.services.mention_extraction_service import MentionExtractionService
from app.domains.ai_monitoring.core.services.prompt_variation_service import PromptVariationService
from app.shared_kernel.common.database.mongodb_store import MongoDBManager

router = APIRouter(prefix="/api/ai-monitoring", tags=["AI Monitoring"])

ai_client_service = AIClientService()
mention_service = MentionExtractionService()
prompt_service = PromptVariationService()
db = MongoDBManager()

try:
    ai_client_service.register_client(AIModelType.CHATGPT, OpenAIClient())
    print("OpenAI client registered successfully")
except Exception as e:
    print(f"Failed to initialize OpenAI client: {e}")



class QueryRequest(BaseModel):
    prompt: str
    brand_id: Optional[str] = None
    brand_name: Optional[str] = None
    model_types: List[str] = ["chatgpt", "claude", "gemini", "perplexity"]


class BrandContextQueryRequest(BaseModel):
    base_prompt: str
    brand_id: str
    include_competitors: bool = True
    model_types: List[str] = ["chatgpt", "claude", "gemini", "perplexity"]


class QueryResponse(BaseModel):
    id: str
    model_type: str
    response_text: str
    mentions: List[dict]
    processing_time_ms: int


@router.post("/query", response_model=List[QueryResponse])
async def query_ai_models(request: QueryRequest):
    """Query multiple AI models and extract brand mentions"""
    results = []
    brand_name = request.brand_name
    
    if request.brand_id and not brand_name:
        from app.domains.brand_management.core.services.brand_service import BrandService
        brand_service = BrandService()
        brand = await brand_service.get_brand(request.brand_id)
        if brand:
            brand_name = brand.name
    
    for model_type_str in request.model_types:
        try:
            model_type = AIModelType(model_type_str)
            model = AIModel(
                id=f"{model_type_str}-1",
                name=model_type_str.title(),
                type=model_type,
                api_endpoint=f"https://api.{model_type_str}.com"
            )
            
            enhanced_prompt = request.prompt
            if brand_name:
                enhanced_prompt = request.prompt.replace('[BRAND]', brand_name)
                if request.brand_id:
                    from app.domains.brand_management.core.services.brand_service import BrandService
                    brand_service_instance = BrandService()
                    brand = await brand_service_instance.get_brand(request.brand_id)
                    if brand and brand.competitors:
                        competitors_text = ", ".join(brand.competitors)
                        enhanced_prompt += f" Please also consider how this compares to alternatives like {competitors_text}."
            
            ai_response = ai_client_service.query_model(model, enhanced_prompt, brand_name)
            
            
            mentions = []
            if brand_name:
                brand_keywords = [brand_name.lower()]
                if request.brand_id:
                    from app.domains.brand_management.core.services.brand_service import BrandService
                    brand_service_instance = BrandService()
                    brand = await brand_service_instance.get_brand(request.brand_id)
                    if brand:
                        brand_keywords.extend(brand.keywords)
                        brand_keywords.extend([c.lower() for c in brand.competitors])
                
                mentions = mention_service.extract_mentions(ai_response, brand_name, brand_keywords)
            
            response_repo = db.get_repository("ai_responses", AIResponse)
            mention_repo = db.get_repository("mentions", Mention)
            
            await response_repo.save(ai_response)
            for mention in mentions:
                await mention_repo.save(mention)
            
            results.append(QueryResponse(
                id=ai_response.id,
                model_type=model_type_str,
                response_text=ai_response.response_text,
                mentions=[{
                    "id": m.id,
                    "position": m.position.value,
                    "sentiment": m.sentiment.value,
                    "context": m.context,
                    "confidence_score": m.confidence_score
                } for m in mentions],
                processing_time_ms=ai_response.processing_time_ms
            ))
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error querying {model_type_str}: {str(e)}")
    
    return results


@router.post("/query-with-brand-context", response_model=List[QueryResponse])
async def query_ai_models_with_brand_context(request: BrandContextQueryRequest):
    """Query AI models with brand context for targeted monitoring"""
    from app.domains.brand_management.core.services.brand_service import BrandService
    brand_service = BrandService()
    
    brand = await brand_service.get_brand(request.brand_id)
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    
    enhanced_prompt = request.base_prompt
    if request.include_competitors and brand.competitors:
        competitors_text = ", ".join(brand.competitors)
        enhanced_prompt += f" Please also consider how this compares to alternatives like {competitors_text}."
    
    query_request = QueryRequest(
        prompt=enhanced_prompt,
        brand_id=request.brand_id,
        brand_name=brand.name,
        model_types=request.model_types
    )
    
    return await query_ai_models(query_request)


def _calculate_relevance(response_text: str, query: str, brand=None) -> int:
    """Calculate relevance score for search results"""
    score = 50
    
    query_lower = query.lower()
    response_lower = response_text.lower()
    
    if query_lower in response_lower:
        score += 30
    
    query_words = query_lower.split()
    for word in query_words:
        if word in response_lower:
            score += 5
    
    if brand:
        if brand.name.lower() in response_lower:
            score += 20
        for competitor in brand.competitors:
            if competitor.lower() in response_lower:
                score += 10
        for keyword in brand.keywords:
            if keyword.lower() in response_lower:
                score += 15
    
    return min(score, 100)


@router.get("/search")
async def search_mentions(query: str, workspace_id: str, brand_id: Optional[str] = None):
    """Search for brand mentions and insights with improved relevance"""
    try:
        response_repo = db.get_repository("ai_responses", AIResponse)
        mention_repo = db.get_repository("mentions", Mention)
        
        brand = None
        if brand_id:
            try:
                from app.domains.brand_management.core.services.brand_service import BrandService
                brand_service = BrandService()
                brand = await brand_service.get_brand(brand_id)
            except Exception as e:
                print(f"Failed to get brand {brand_id}: {e}")
        
        ai_responses = await response_repo.find_all()
        mentions = await mention_repo.find_all()
        
        print(f"Debug: Found {len(ai_responses)} AI responses and {len(mentions)} mentions")
        
        filtered_responses = ai_responses
        
        results = []
        for response in filtered_responses[:10]:
            relevance_score = _calculate_relevance(response.response_text, query, brand)
            
            if relevance_score > 40:
                result_type = "insight"
                if brand and brand.name.lower() in response.response_text.lower():
                    result_type = "mention"
                
                model_name = "AI Model"
                if hasattr(response, 'model_id') and response.model_id:
                    model_name = response.model_id.split('-')[0].title()
                elif hasattr(response, 'model_type'):
                    model_name = response.model_type.title()
                
                results.append({
                    "id": f"search-{response.id}",
                    "type": result_type,
                    "title": f"AI response about {query}",
                    "content": response.response_text[:300] + "..." if len(response.response_text) > 300 else response.response_text,
                    "source": model_name,
                    "timestamp": getattr(response, 'timestamp', 'Recently'),
                    "relevanceScore": relevance_score,
                    "brand": brand.name if brand else "General"
                })
        
        results.sort(key=lambda x: x["relevanceScore"], reverse=True)
        print(f"Debug: Returning {len(results)} search results")
        return results
        
    except Exception as e:
        print(f"Search error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")


@router.get("/prompt-variations/{prompt}")
async def get_prompt_variations(prompt: str):
    """Generate variations of a base prompt"""
    variations = prompt_service.generate_variations(prompt)
    return {"variations": variations}


@router.get("/responses")
async def get_ai_responses():
    """Get all AI responses for dashboard display"""
    try:
        from app.shared_kernel.common.database.mongodb_store import MongoDBManager
        db = MongoDBManager()
        response_repo = db.get_repository("ai_responses", dict)
        responses = await response_repo.find_all()
        
        return [{
            "id": response.get('id', 'unknown') if isinstance(response, dict) else getattr(response, 'id', 'unknown'),
            "model_type": response.get('model_id', 'unknown') if isinstance(response, dict) else getattr(response, 'model_id', 'unknown'),
            "response_text": response.get('response_text', '') if isinstance(response, dict) else getattr(response, 'response_text', ''),
            "timestamp": response.get('timestamp', '') if isinstance(response, dict) else getattr(response, 'timestamp', ''),
            "processing_time_ms": response.get('processing_time_ms', 0) if isinstance(response, dict) else getattr(response, 'processing_time_ms', 0)
        } for response in responses if response]
    except Exception as e:
        print(f"Error in get_ai_responses: {e}")
        import traceback
        traceback.print_exc()
        return []


@router.get("/performance-metrics")
async def get_performance_metrics():
    """Get AI model performance metrics and statistics"""
    try:
        from app.shared_kernel.common.database.mongodb_store import MongoDBManager
        import statistics
        from collections import defaultdict
        
        db = MongoDBManager()
        response_repo = db.get_repository("ai_responses", dict)
        responses = await response_repo.find_all()
        
        if not responses:
            return {
                "total_queries": 0,
                "models": {},
                "overall_stats": {
                    "avg_response_time": 0,
                    "success_rate": 0,
                    "total_errors": 0,
                    "queries_per_hour": 0
                }
            }
        
        model_data = defaultdict(list)
        total_queries = len(responses)
        error_count = 0
        
        for response in responses:
            model_id = response.get('model_id', 'unknown') if isinstance(response, dict) else getattr(response, 'model_id', 'unknown')
            processing_time = response.get('processing_time_ms', 0) if isinstance(response, dict) else getattr(response, 'processing_time_ms', 0)
            response_text = response.get('response_text', '') if isinstance(response, dict) else getattr(response, 'response_text', '')
            
            is_error = "currently not available" in response_text or "API is currently unavailable" in response_text
            if is_error:
                error_count += 1
            
            model_data[model_id].append({
                "processing_time": processing_time,
                "is_error": is_error,
                "response_length": len(response_text)
            })
        
        model_metrics = {}
        for model_id, data in model_data.items():
            processing_times = [d["processing_time"] for d in data if not d["is_error"]]
            error_count_model = sum(1 for d in data if d["is_error"])
            
            model_metrics[model_id] = {
                "total_queries": len(data),
                "success_rate": ((len(data) - error_count_model) / len(data)) * 100 if data else 0,
                "avg_response_time": statistics.mean(processing_times) if processing_times else 0,
                "min_response_time": min(processing_times) if processing_times else 0,
                "max_response_time": max(processing_times) if processing_times else 0,
                "error_count": error_count_model,
                "avg_response_length": statistics.mean([d["response_length"] for d in data]) if data else 0,
                "uptime_percentage": ((len(data) - error_count_model) / len(data)) * 100 if data else 0
            }
        
        all_processing_times = []
        for model_data_list in model_data.values():
            all_processing_times.extend([d["processing_time"] for d in model_data_list if not d["is_error"]])
        
        overall_stats = {
            "avg_response_time": statistics.mean(all_processing_times) if all_processing_times else 0,
            "success_rate": ((total_queries - error_count) / total_queries) * 100 if total_queries else 0,
            "total_errors": error_count,
            "queries_per_hour": total_queries
        }
        
        return {
            "total_queries": total_queries,
            "models": model_metrics,
            "overall_stats": overall_stats
        }
        
    except Exception as e:
        print(f"Error in get_performance_metrics: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to get performance metrics: {str(e)}")


@router.get("/model-comparison")
async def get_model_comparison():
    """Get comparative analysis between AI models"""
    try:
        from app.shared_kernel.common.database.mongodb_store import MongoDBManager
        import statistics
        from collections import defaultdict
        
        db = MongoDBManager()
        response_repo = db.get_repository("ai_responses", dict)
        responses = await response_repo.find_all()
        
        if not responses:
            return {"models": [], "comparison_metrics": {}}
        
        model_stats = defaultdict(list)
        
        for response in responses:
            model_id = response.get('model_id', 'unknown') if isinstance(response, dict) else getattr(response, 'model_id', 'unknown')
            processing_time = response.get('processing_time_ms', 0) if isinstance(response, dict) else getattr(response, 'processing_time_ms', 0)
            response_text = response.get('response_text', '') if isinstance(response, dict) else getattr(response, 'response_text', '')
            
            is_available = "currently not available" not in response_text and "API is currently unavailable" not in response_text
            
            model_stats[model_id].append({
                "processing_time": processing_time,
                "response_length": len(response_text),
                "is_available": is_available
            })
        
        comparison_data = []
        for model_id, stats in model_stats.items():
            available_responses = [s for s in stats if s["is_available"]]
            
            model_name = model_id.split('-')[0].title() if '-' in model_id else model_id.title()
            
            comparison_data.append({
                "model_name": model_name,
                "model_id": model_id,
                "total_queries": len(stats),
                "successful_queries": len(available_responses),
                "availability_score": (len(available_responses) / len(stats)) * 100 if stats else 0,
                "avg_response_time": statistics.mean([s["processing_time"] for s in available_responses]) if available_responses else 0,
                "response_quality_score": min(95, max(60, statistics.mean([min(100, s["response_length"] / 10) for s in available_responses]))) if available_responses else 0,
                "reliability_index": (len(available_responses) / len(stats)) * 100 if stats else 0,
                "performance_grade": "A" if len(available_responses) / len(stats) > 0.9 else "B" if len(available_responses) / len(stats) > 0.7 else "C"
            })
        
        comparison_data.sort(key=lambda x: x["availability_score"], reverse=True)
        
        return {
            "models": comparison_data,
            "comparison_metrics": {
                "total_models_tested": len(comparison_data),
                "best_performing_model": comparison_data[0]["model_name"] if comparison_data else None,
                "average_availability": statistics.mean([m["availability_score"] for m in comparison_data]) if comparison_data else 0,
                "average_response_time": statistics.mean([m["avg_response_time"] for m in comparison_data if m["avg_response_time"] > 0]) if comparison_data else 0
            }
        }
        
    except Exception as e:
        print(f"Error in get_model_comparison: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to get model comparison: {str(e)}")


@router.get("/health-status")
async def get_health_status():
    """Get real-time health status of AI services"""
    try:
        from app.shared_kernel.common.database.mongodb_store import MongoDBManager
        from datetime import datetime, timedelta
        
        db = MongoDBManager()
        response_repo = db.get_repository("ai_responses", dict)
        
        current_time = int(datetime.now().timestamp())
        seven_days_ago = current_time - (7 * 24 * 3600)
        
        all_responses = await response_repo.find_all()
        recent_responses = [
            r for r in all_responses 
            if isinstance(r, dict) and r.get('timestamp') and 
            int(r.get('timestamp', 0)) > seven_days_ago
        ]
        
        expected_models = ['chatgpt-1', 'claude-1', 'gemini-1', 'perplexity-1']
        
        health_status = []
        for model_id in expected_models:
            model_responses = [r for r in recent_responses if r.get('model_id') == model_id]
            
            if not model_responses:
                status = "inactive"
                uptime = 0
                avg_response_time = 0
                error_rate = 100
            else:
                available_responses = [
                    r for r in model_responses 
                    if "currently not available" not in r.get('response_text', '') and 
                       "API is currently unavailable" not in r.get('response_text', '')
                ]
                
                uptime = (len(available_responses) / len(model_responses)) * 100
                error_rate = ((len(model_responses) - len(available_responses)) / len(model_responses)) * 100
                
                if uptime > 90:
                    status = "healthy"
                elif uptime > 50:
                    status = "degraded"
                else:
                    status = "unhealthy"
                
                avg_response_time = sum(r.get('processing_time_ms', 0) for r in available_responses) / len(available_responses) if available_responses else 0
            
            model_name = model_id.split('-')[0].title()
            health_status.append({
                "model_name": model_name,
                "model_id": model_id,
                "status": status,
                "uptime_percentage": round(uptime, 1),
                "avg_response_time": round(avg_response_time, 0),
                "error_rate": round(error_rate, 1),
                "last_query": max([int(r.get('timestamp', 0)) for r in model_responses]) if model_responses else 0,
                "queries_last_hour": len(model_responses)
            })
        
        overall_uptime = sum(h["uptime_percentage"] for h in health_status) / len(health_status) if health_status else 0
        system_status = "healthy" if overall_uptime > 75 else "degraded" if overall_uptime > 50 else "unhealthy"
        
        return {
            "system_status": system_status,
            "overall_uptime": round(overall_uptime, 1),
            "models": health_status,
            "last_updated": current_time,
            "monitoring_period": "7 days"
        }
        
    except Exception as e:
        print(f"Error in get_health_status: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to get health status: {str(e)}")

@router.delete("/clear-all-data")
async def clear_all_data():
    """Clear all data from the application"""
    try:
        await db.clear_all()
        return {"message": "All data cleared successfully", "status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear data: {str(e)}")
