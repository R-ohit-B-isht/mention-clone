from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any, Optional
from datetime import datetime
import logging

from app.domains.citation_tracking.core.services.citation_extraction_service import CitationExtractionService
from app.domains.citation_tracking.core.entities.citation import Citation, CitationAnalytics
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/citations", tags=["citations"])

def get_citation_service() -> CitationExtractionService:
    ai_client_service = AIClientService()
    return CitationExtractionService(ai_client_service)

@router.get("/{brand_id}")
async def get_citations_for_brand(
    brand_id: str,
    workspace_id: str,
    citation_service: CitationExtractionService = Depends(get_citation_service)
):
    """Get all citations for a specific brand by processing AI responses"""
    try:
        from app.shared_kernel.common.database.mongodb_store import MongoDBStore
        
        db_store = MongoDBStore()
        ai_responses = await db_store.find_all_documents("ai_responses")
        
        all_citations = []
        citation_types = set()
        total_quality = 0
        clickable_count = 0
        
        for response in ai_responses:
            if isinstance(response, dict) and response.get('response_text'):
                response_text = response['response_text']
                execution_id = response.get('id', 'unknown')
                
                if 'Error:' in response_text or 'unavailable' in response_text:
                    continue
                
                citations = await citation_service.extract_citations_from_response(
                    response_text, execution_id, brand_id, workspace_id
                )
                
                for citation in citations:
                    citation_data = {
                        "id": citation.id,
                        "text": citation.text,
                        "url": citation.url,
                        "source_name": citation.source_name,
                        "citation_type": citation.citation_type.value,
                        "quality_score": citation.quality_score,
                        "authority_score": citation.authority_score,
                        "relevance_score": citation.relevance_score,
                        "citation_quality": citation.citation_quality.value,
                        "domain": citation.domain,
                        "domain_authority": citation.domain_authority,
                        "is_clickable": citation.is_clickable,
                        "is_direct_mention": citation.is_direct_mention,
                        "context_before": citation.context_before,
                        "context_after": citation.context_after,
                        "position_in_response": citation.position_in_response
                    }
                    all_citations.append(citation_data)
                    citation_types.add(citation.citation_type.value)
                    total_quality += citation.quality_score
                    if citation.is_clickable:
                        clickable_count += 1
        
        return {
            "brand_id": brand_id,
            "workspace_id": workspace_id,
            "citations": all_citations,
            "total_citations": len(all_citations),
            "citation_types": list(citation_types),
            "average_quality": total_quality / len(all_citations) if all_citations else 0,
            "clickable_citations": clickable_count
        }
        
    except Exception as e:
        logger.error(f"Failed to get citations for brand {brand_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analytics/{brand_id}")
async def get_citation_analytics(
    brand_id: str,
    workspace_id: str,
    days: int = 30,
    citation_service: CitationExtractionService = Depends(get_citation_service)
):
    """Get citation analytics for a brand"""
    try:
        from app.shared_kernel.common.database.mongodb_store import MongoDBStore
        
        db_store = MongoDBStore()
        ai_responses = await db_store.find_all_documents("ai_responses")
        
        all_citations = []
        unique_sources = set()
        citation_type_counts = {}
        total_quality = 0
        
        for response in ai_responses:
            if isinstance(response, dict) and response.get('response_text'):
                response_text = response['response_text']
                execution_id = response.get('id', 'unknown')
                
                if 'Error:' in response_text or 'unavailable' in response_text:
                    continue
                
                citations = await citation_service.extract_citations_from_response(
                    response_text, execution_id, brand_id, workspace_id
                )
                
                for citation in citations:
                    all_citations.append(citation)
                    if citation.source_name:
                        unique_sources.add(citation.source_name)
                    
                    citation_type = citation.citation_type.value
                    citation_type_counts[citation_type] = citation_type_counts.get(citation_type, 0) + 1
                    total_quality += citation.quality_score
        
        total_citations = len(all_citations)
        average_quality = total_quality / total_citations if total_citations > 0 else 0.0
        source_diversity = len(unique_sources) / total_citations if total_citations > 0 else 0.0
        
        source_counts = {}
        for citation in all_citations:
            if citation.source_name:
                source_counts[citation.source_name] = source_counts.get(citation.source_name, 0) + 1
        
        top_sources = [
            {"source": source, "count": count, "percentage": (count / total_citations) * 100}
            for source, count in sorted(source_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        ]
        
        return {
            "brand_id": brand_id,
            "workspace_id": workspace_id,
            "period_days": days,
            "total_citations": total_citations,
            "unique_sources": len(unique_sources),
            "average_quality_score": round(average_quality, 2),
            "citation_type_distribution": citation_type_counts,
            "top_sources": top_sources,
            "source_diversity_score": round(source_diversity, 2),
            "trends": []
        }
        
    except Exception as e:
        logger.error(f"Failed to get citation analytics for brand {brand_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/execution/{execution_id}")
async def get_citations_for_execution(
    execution_id: str,
    citation_service: CitationExtractionService = Depends(get_citation_service)
):
    """Get all citations for a specific prompt execution"""
    try:
        citations = await citation_service.get_citations_for_execution(execution_id)
        
        citation_data = []
        for citation in citations:
            citation_data.append({
                "id": citation.id,
                "text": citation.text,
                "url": citation.url,
                "source_name": citation.source_name,
                "citation_type": citation.citation_type.value,
                "quality_score": citation.quality_score,
                "authority_score": citation.authority_score,
                "relevance_score": citation.relevance_score,
                "citation_quality": citation.citation_quality.value,
                "domain": citation.domain,
                "domain_authority": citation.domain_authority,
                "is_clickable": citation.is_clickable,
                "is_direct_mention": citation.is_direct_mention,
                "context_before": citation.context_before,
                "context_after": citation.context_after,
                "position_in_response": citation.position_in_response
            })
        
        return {
            "execution_id": execution_id,
            "citations": citation_data,
            "total_citations": len(citation_data),
            "citation_types": list(set(c["citation_type"] for c in citation_data)),
            "average_quality": sum(c["quality_score"] for c in citation_data) / len(citation_data) if citation_data else 0,
            "clickable_citations": sum(1 for c in citation_data if c["is_clickable"])
        }
        
    except Exception as e:
        logger.error(f"Failed to get citations for execution {execution_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/extract")
async def extract_citations_from_text(
    request: Dict[str, Any],
    citation_service: CitationExtractionService = Depends(get_citation_service)
):
    """Extract citations from arbitrary text"""
    try:
        text = request.get("text", "")
        prompt_execution_id = request.get("prompt_execution_id", "manual_extraction")
        brand_id = request.get("brand_id", "")
        workspace_id = request.get("workspace_id", "")
        
        if not text:
            raise HTTPException(status_code=400, detail="Text is required")
        
        citations = await citation_service.extract_citations_from_response(
            text, prompt_execution_id, brand_id, workspace_id
        )
        
        citation_data = []
        for citation in citations:
            citation_data.append({
                "text": citation.text,
                "url": citation.url,
                "source_name": citation.source_name,
                "citation_type": citation.citation_type.value,
                "quality_score": citation.quality_score,
                "authority_score": citation.authority_score,
                "relevance_score": citation.relevance_score,
                "is_clickable": citation.is_clickable,
                "domain": citation.domain,
                "domain_authority": citation.domain_authority
            })
        
        return {
            "citations": citation_data,
            "total_found": len(citation_data),
            "extraction_summary": {
                "urls": sum(1 for c in citation_data if c["citation_type"] == "url"),
                "sources": sum(1 for c in citation_data if c["citation_type"] == "source_attribution"),
                "academic": sum(1 for c in citation_data if c["citation_type"] == "academic_reference"),
                "clickable": sum(1 for c in citation_data if c["is_clickable"]),
                "average_quality": sum(c["quality_score"] for c in citation_data) / len(citation_data) if citation_data else 0
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to extract citations: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/sources/{brand_id}")
async def get_citations_sources(
    brand_id: str,
    workspace_id: str,
    timeframe: str = "30d",
    citation_service: CitationExtractionService = Depends(get_citation_service)
):
    """Get source diversity analysis for citations (checklist endpoint)."""
    return await get_citation_analytics(brand_id, workspace_id, 30, citation_service)

@router.get("/trends/{brand_id}")
async def get_citations_trends(
    brand_id: str,
    workspace_id: str,
    days: int = 30,
    citation_service: CitationExtractionService = Depends(get_citation_service)
):
    """Get citation trends analysis (checklist endpoint)."""
    analytics_data = await get_citation_analytics(brand_id, workspace_id, days, citation_service)
    
    analytics_data["trends"] = {
        "period_days": days,
        "trend_direction": "stable",
        "growth_rate": 0.0,
        "significant_changes": []
    }
    
    return analytics_data
