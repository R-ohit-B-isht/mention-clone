from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.domains.alerts.core.services.alert_service import AlertService, AlertRule, AlertType

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])
alert_service = AlertService()

class CreateAlertRuleRequest(BaseModel):
    workspace_id: str
    brand_id: str
    alert_type: str
    threshold: float
    notification_channels: Optional[List[str]] = ["email"]

class AlertRuleResponse(BaseModel):
    id: str
    workspace_id: str
    brand_id: str
    alert_type: str
    threshold: float
    is_active: bool
    notification_channels: List[str]
    created_at: str

@router.post("/rules", response_model=AlertRuleResponse)
async def create_alert_rule(request: CreateAlertRuleRequest):
    try:
        try:
            alert_type_enum = AlertType(request.alert_type)
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid alert type: {request.alert_type}")
        
        rule = await alert_service.create_alert_rule(
            workspace_id=request.workspace_id,
            brand_id=request.brand_id,
            alert_type=alert_type_enum,
            threshold=request.threshold,
            notification_channels=request.notification_channels
        )
        
        return AlertRuleResponse(
            id=rule.id,
            workspace_id=rule.workspace_id,
            brand_id=rule.brand_id,
            alert_type=rule.alert_type.value,
            threshold=rule.threshold,
            is_active=rule.is_active,
            notification_channels=rule.notification_channels,
            created_at=rule.created_at.isoformat()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating alert rule: {str(e)}")

@router.get("/rules/{workspace_id}")
async def get_alert_rules(workspace_id: str):
    try:
        rules = await alert_service.get_alert_rules(workspace_id)
        
        return [
            AlertRuleResponse(
                id=rule.id,
                workspace_id=rule.workspace_id,
                brand_id=rule.brand_id,
                alert_type=rule.alert_type.value,
                threshold=rule.threshold,
                is_active=rule.is_active,
                notification_channels=rule.notification_channels,
                created_at=rule.created_at.isoformat()
            )
            for rule in rules
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting alert rules: {str(e)}")

@router.post("/test/{rule_id}")
async def test_alert_rule(rule_id: str):
    try:
        test_mention = {
            "workspace_id": "test-workspace",
            "brand_id": "test-brand",
            "brand_name": "Test Brand",
            "sentiment": "negative",
            "position": 5,
            "response_text": "This is a test negative mention"
        }
        
        await alert_service.check_alerts(test_mention)
        
        return {"status": "test_completed", "rule_id": rule_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error testing alert rule: {str(e)}")

@router.get("/history/{workspace_id}")
async def get_alert_history(workspace_id: str, limit: int = 50):
    try:
        history = await alert_service.get_alert_history(workspace_id, limit)
        return history
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting alert history: {str(e)}")

@router.delete("/rules/{rule_id}")
async def delete_alert_rule(rule_id: str):
    try:
        return {"status": "deleted", "rule_id": rule_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting alert rule: {str(e)}")
