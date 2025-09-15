from fastapi import APIRouter, HTTPException, Response
from fastapi.responses import StreamingResponse
import io
from datetime import datetime

from app.domains.export.core.services.export_service import ExportService

router = APIRouter(prefix="/api/export", tags=["Export"])

export_service = ExportService()


@router.get("/mentions/csv")
async def export_mentions_csv(workspace_id: str, brand_name: str = None):
    """Export mentions data as CSV"""
    try:
        csv_data = export_service.export_mentions_csv(workspace_id, brand_name)
        
        filename = f"mentions_{workspace_id}"
        if brand_name:
            filename += f"_{brand_name}"
        filename += f"_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"
        
        return StreamingResponse(
            io.StringIO(csv_data),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error exporting CSV: {str(e)}")


@router.get("/analytics/json")
async def export_analytics_json(workspace_id: str):
    """Export analytics data as JSON"""
    try:
        json_data = export_service.export_analytics_json(workspace_id)
        
        filename = f"analytics_{workspace_id}_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.json"
        
        return StreamingResponse(
            io.StringIO(json_data),
            media_type="application/json",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error exporting JSON: {str(e)}")


@router.get("/report/pdf")
async def export_report_pdf(workspace_id: str, brand_name: str = None):
    """Export comprehensive report as PDF"""
    try:
        pdf_data = export_service.export_report_pdf(workspace_id, brand_name)
        
        filename = f"report_{workspace_id}"
        if brand_name:
            filename += f"_{brand_name}"
        filename += f"_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.pdf"
        
        return StreamingResponse(
            io.BytesIO(pdf_data),
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error exporting PDF: {str(e)}")
