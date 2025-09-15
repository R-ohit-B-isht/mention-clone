import csv
import json
from typing import List, Dict, Any
from datetime import datetime
import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import inch

from app.shared_kernel.common.database.in_memory_store import DatabaseManager


class ExportService:
    def __init__(self):
        self.db = DatabaseManager()
    
    def export_mentions_csv(self, workspace_id: str, brand_name: str = None) -> str:
        mention_repo = self.db.get_repository("mentions")
        mentions = mention_repo.find_all()
        
        if brand_name:
            mentions = [m for m in mentions if m.brand_name == brand_name]
        
        output = io.StringIO()
        writer = csv.writer(output)
        
        writer.writerow([
            'ID', 'Brand Name', 'Model', 'Query', 'Response', 
            'Sentiment', 'Position', 'Timestamp'
        ])
        
        for mention in mentions:
            writer.writerow([
                mention.id,
                mention.brand_name,
                mention.model_id,
                mention.query,
                mention.response_text,
                mention.sentiment,
                mention.position,
                mention.timestamp.isoformat() if mention.timestamp else ''
            ])
        
        return output.getvalue()
    
    def export_analytics_json(self, workspace_id: str) -> str:
        response_repo = self.db.get_repository("ai_responses")
        mention_repo = self.db.get_repository("mentions")
        
        responses = response_repo.find_all()
        mentions = mention_repo.find_all()
        
        analytics_data = {
            "workspace_id": workspace_id,
            "export_timestamp": datetime.utcnow().isoformat(),
            "summary": {
                "total_queries": len(responses),
                "total_mentions": len(mentions),
                "models_used": list(set([r.model_id for r in responses])),
                "date_range": {
                    "start": min([r.timestamp for r in responses]).isoformat() if responses else None,
                    "end": max([r.timestamp for r in responses]).isoformat() if responses else None
                }
            },
            "responses": [
                {
                    "id": r.id,
                    "model_id": r.model_id,
                    "prompt": r.prompt,
                    "response_text": r.response_text,
                    "processing_time_ms": r.processing_time_ms,
                    "timestamp": r.timestamp.isoformat()
                }
                for r in responses
            ],
            "mentions": [
                {
                    "id": m.id,
                    "brand_name": m.brand_name,
                    "model_id": m.model_id,
                    "query": m.query,
                    "response_text": m.response_text,
                    "sentiment": m.sentiment,
                    "position": m.position,
                    "timestamp": m.timestamp.isoformat() if m.timestamp else None
                }
                for m in mentions
            ]
        }
        
        return json.dumps(analytics_data, indent=2)
    
    def export_report_pdf(self, workspace_id: str, brand_name: str = None) -> bytes:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        story = []
        
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            spaceAfter=30,
            textColor=colors.darkblue
        )
        
        story.append(Paragraph("Brand Mentions Report", title_style))
        story.append(Spacer(1, 12))
        
        if brand_name:
            story.append(Paragraph(f"Brand: {brand_name}", styles['Heading2']))
            story.append(Spacer(1, 12))
        
        story.append(Paragraph(f"Workspace: {workspace_id}", styles['Normal']))
        story.append(Paragraph(f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC", styles['Normal']))
        story.append(Spacer(1, 20))
        
        mention_repo = self.db.get_repository("mentions")
        mentions = mention_repo.find_all()
        
        if brand_name:
            mentions = [m for m in mentions if m.brand_name == brand_name]
        
        if mentions:
            story.append(Paragraph("Summary", styles['Heading2']))
            story.append(Spacer(1, 12))
            
            summary_data = [
                ['Metric', 'Value'],
                ['Total Mentions', str(len(mentions))],
                ['Positive Sentiment', str(len([m for m in mentions if m.sentiment == 'positive']))],
                ['Neutral Sentiment', str(len([m for m in mentions if m.sentiment == 'neutral']))],
                ['Negative Sentiment', str(len([m for m in mentions if m.sentiment == 'negative']))],
                ['Average Position', f"{sum([m.position for m in mentions if m.position]) / len([m for m in mentions if m.position]):.1f}" if any(m.position for m in mentions) else 'N/A']
            ]
            
            summary_table = Table(summary_data)
            summary_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 14),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))
            
            story.append(summary_table)
            story.append(Spacer(1, 20))
            
            story.append(Paragraph("Recent Mentions", styles['Heading2']))
            story.append(Spacer(1, 12))
            
            for mention in mentions[:10]:
                story.append(Paragraph(f"<b>Model:</b> {mention.model_id}", styles['Normal']))
                story.append(Paragraph(f"<b>Sentiment:</b> {mention.sentiment}", styles['Normal']))
                story.append(Paragraph(f"<b>Response:</b> {mention.response_text[:200]}...", styles['Normal']))
                story.append(Spacer(1, 12))
        else:
            story.append(Paragraph("No mentions found for the specified criteria.", styles['Normal']))
        
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
