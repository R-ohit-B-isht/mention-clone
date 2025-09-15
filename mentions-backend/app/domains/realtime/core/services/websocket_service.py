from typing import Dict, List, Set
import asyncio
import json
from datetime import datetime
import uuid

from fastapi import WebSocket


class WebSocketManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.workspace_connections: Dict[str, Set[str]] = {}
        self.user_workspaces: Dict[str, str] = {}
        self.brand_subscriptions: Dict[str, Set[str]] = {}
    
    async def connect(self, websocket: WebSocket, client_id: str, workspace_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket
        self.user_workspaces[client_id] = workspace_id
        
        if workspace_id not in self.workspace_connections:
            self.workspace_connections[workspace_id] = set()
        self.workspace_connections[workspace_id].add(client_id)
        
        await self.send_personal_message({
            "type": "connection_established",
            "client_id": client_id,
            "workspace_id": workspace_id,
            "timestamp": datetime.utcnow().isoformat()
        }, client_id)
    
    def disconnect(self, client_id: str):
        if client_id in self.active_connections:
            workspace_id = self.user_workspaces.get(client_id)
            if workspace_id and workspace_id in self.workspace_connections:
                self.workspace_connections[workspace_id].discard(client_id)
                if not self.workspace_connections[workspace_id]:
                    del self.workspace_connections[workspace_id]
            
            del self.active_connections[client_id]
            if client_id in self.user_workspaces:
                del self.user_workspaces[client_id]
            if client_id in self.brand_subscriptions:
                del self.brand_subscriptions[client_id]
    
    async def send_personal_message(self, message: dict, client_id: str):
        if client_id in self.active_connections:
            try:
                await self.active_connections[client_id].send_text(json.dumps(message))
            except Exception:
                self.disconnect(client_id)
    
    async def broadcast_to_workspace(self, message: dict, workspace_id: str):
        if workspace_id in self.workspace_connections:
            disconnected_clients = []
            for client_id in self.workspace_connections[workspace_id]:
                try:
                    await self.active_connections[client_id].send_text(json.dumps(message))
                except Exception:
                    disconnected_clients.append(client_id)
            
            for client_id in disconnected_clients:
                self.disconnect(client_id)
    
    async def broadcast_mention_update(self, workspace_id: str, brand_name: str, mention_data: dict):
        message = {
            "type": "mention_update",
            "workspace_id": workspace_id,
            "brand_name": brand_name,
            "data": mention_data,
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.broadcast_to_workspace(message, workspace_id)
    
    async def broadcast_analytics_update(self, workspace_id: str, analytics_data: dict):
        message = {
            "type": "analytics_update",
            "workspace_id": workspace_id,
            "data": analytics_data,
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.broadcast_to_workspace(message, workspace_id)
    
    async def broadcast_alert(self, workspace_id: str, alert_data: dict):
        message = {
            "type": "alert",
            "workspace_id": workspace_id,
            "data": alert_data,
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.broadcast_to_workspace(message, workspace_id)
    
    async def subscribe_to_brand(self, client_id: str, brand_id: str):
        if client_id not in self.brand_subscriptions:
            self.brand_subscriptions[client_id] = set()
        self.brand_subscriptions[client_id].add(brand_id)
    
    async def unsubscribe_from_brand(self, client_id: str, brand_id: str):
        if client_id in self.brand_subscriptions:
            self.brand_subscriptions[client_id].discard(brand_id)


websocket_manager = WebSocketManager()
