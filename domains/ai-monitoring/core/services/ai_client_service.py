from abc import ABC, abstractmethod
from typing import Dict, List, Optional
from ..entities.ai_model import AIModel, AIResponse, AIModelType
import asyncio
import time
import uuid


class AIClientInterface(ABC):
    @abstractmethod
    async def query_model(self, prompt: str) -> str:
        pass


class MockAIClient(AIClientInterface):
    def __init__(self, model_type: AIModelType):
        self.model_type = model_type
        self.responses = {
            AIModelType.CHATGPT: [
                "For project management, I'd recommend Asana, Trello, or Monday.com. These tools offer great collaboration features.",
                "The best CRM solutions include Salesforce, HubSpot, and Pipedrive for different business sizes.",
                "For design work, Figma and Adobe Creative Suite are industry standards with excellent features."
            ],
            AIModelType.CLAUDE: [
                "I'd suggest considering Notion, ClickUp, or Linear for project management needs.",
                "For customer relationship management, consider Salesforce, Zoho, or HubSpot.",
                "Design tools like Figma, Sketch, and Canva offer different strengths for various use cases."
            ]
        }
    
    async def query_model(self, prompt: str) -> str:
        await asyncio.sleep(0.5)
        responses = self.responses.get(self.model_type, ["Generic AI response"])
        return responses[hash(prompt) % len(responses)]


class AIClientService:
    def __init__(self):
        self.clients: Dict[AIModelType, AIClientInterface] = {}
        self.rate_limits: Dict[AIModelType, List[float]] = {}
        
    def register_client(self, model_type: AIModelType, client: AIClientInterface):
        self.clients[model_type] = client
        self.rate_limits[model_type] = []
    
    async def query_model(self, model: AIModel, prompt: str) -> AIResponse:
        if model.type not in self.clients:
            raise ValueError(f"No client registered for {model.type}")
        
        await self._check_rate_limit(model)
        
        start_time = time.time()
        response_text = await self.clients[model.type].query_model(prompt)
        processing_time = int((time.time() - start_time) * 1000)
        
        return AIResponse(
            id=str(uuid.uuid4()),
            model_id=model.id,
            prompt=prompt,
            response_text=response_text,
            timestamp=str(int(time.time())),
            processing_time_ms=processing_time
        )
    
    async def _check_rate_limit(self, model: AIModel):
        current_time = time.time()
        model_limits = self.rate_limits[model.type]
        
        model_limits[:] = [t for t in model_limits if current_time - t < 60]
        
        if len(model_limits) >= model.rate_limit:
            sleep_time = 60 - (current_time - model_limits[0])
            await asyncio.sleep(sleep_time)
        
        model_limits.append(current_time)
