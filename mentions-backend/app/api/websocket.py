from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
import uuid

from app.domains.realtime.core.services.websocket_service import websocket_manager

router = APIRouter()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, workspace_id: str = Query(...)):
    client_id = str(uuid.uuid4())
    
    try:
        await websocket_manager.connect(websocket, client_id, workspace_id)
        
        while True:
            data = await websocket.receive_text()
            
    except WebSocketDisconnect:
        websocket_manager.disconnect(client_id)
    except Exception as e:
        websocket_manager.disconnect(client_id)
