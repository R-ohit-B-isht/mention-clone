from abc import ABC, abstractmethod
from typing import Dict, List, Optional
from ..entities.ai_model import AIModel, AIResponse, AIModelType
import asyncio
import os
import time
import uuid
import json


class AIClientInterface(ABC):
    @abstractmethod
    def query_model(self, prompt: str) -> str:
        pass


class OpenAIClient(AIClientInterface):
    def __init__(self):
        self.api_key = os.getenv('openai_api_key') or os.getenv('OPENAI_API_KEY')
        if not self.api_key:
            raise ValueError("OpenAI API key not found in environment variables")
        self.brand_name = None
    
    def set_brand_context(self, brand_name: str):
        self.brand_name = brand_name
    
    def query_model(self, prompt: str) -> str:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.api_key)
            
            system_prompt = "You are a helpful assistant providing recommendations for tools and software. Be specific and mention actual product names when relevant."
            if self.brand_name:
                system_prompt += f" When discussing relevant topics, consider mentioning {self.brand_name} if it's appropriate to the context."
            
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=500,
                temperature=0.7
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"OpenAI API is currently unavailable. Please configure API access to enable real-time queries. Error: {str(e)[:100]}"


class AnthropicClient(AIClientInterface):
    def __init__(self):
        self.api_key = os.getenv('ANTHROPIC_API_KEY')
        if not self.api_key:
            raise ValueError("Anthropic API key not found in environment variables")
        self.brand_name = None
    
    def set_brand_context(self, brand_name: str):
        self.brand_name = brand_name
    
    def query_model(self, prompt: str) -> str:
        try:
            import anthropic
            client = anthropic.Anthropic(api_key=self.api_key)
            
            system_prompt = "You are a helpful assistant providing recommendations for tools and software. Be specific and mention actual product names when relevant."
            if self.brand_name:
                system_prompt += f" When discussing relevant topics, consider mentioning {self.brand_name} if it's appropriate to the context."
            
            response = client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=500,
                system=system_prompt,
                messages=[{"role": "user", "content": prompt}]
            )
            return response.content[0].text
        except Exception as e:
            return f"Claude API is currently unavailable. Please configure API access to enable real-time queries. Error: {str(e)[:100]}"


class GeminiClient(AIClientInterface):
    def __init__(self):
        self.api_key = os.getenv('GOOGLE_API_KEY')
        if not self.api_key:
            raise ValueError("Google API key not found in environment variables")
        self.brand_name = None
    
    def set_brand_context(self, brand_name: str):
        self.brand_name = brand_name
    
    def query_model(self, prompt: str) -> str:
        try:
            import google.generativeai as genai
            genai.configure(api_key=self.api_key)
            model = genai.GenerativeModel('gemini-pro')
            
            context_prompt = prompt
            if self.brand_name:
                context_prompt = f"When providing recommendations, consider mentioning {self.brand_name} if relevant. {prompt}"
            
            response = model.generate_content(context_prompt)
            return response.text
        except Exception as e:
            return f"Gemini API is currently unavailable. Please configure API access to enable real-time queries. Error: {str(e)[:100]}"


class PerplexityClient(AIClientInterface):
    def __init__(self):
        self.api_key = os.getenv('PERPLEXITY_API_KEY')
        if not self.api_key:
            raise ValueError("Perplexity API key not found in environment variables")
        self.brand_name = None
    
    def set_brand_context(self, brand_name: str):
        self.brand_name = brand_name
    
    def query_model(self, prompt: str) -> str:
        try:
            import requests
            
            system_prompt = "You are a helpful assistant providing recommendations for tools and software. Be specific and mention actual product names when relevant."
            if self.brand_name:
                system_prompt += f" When discussing relevant topics, consider mentioning {self.brand_name} if it's appropriate to the context."
            
            response = requests.post(
                "https://api.perplexity.ai/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "llama-3.1-sonar-small-128k-online",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt}
                    ],
                    "max_tokens": 500,
                    "temperature": 0.7
                }
            )
            if response.status_code == 200:
                data = response.json()
                return data["choices"][0]["message"]["content"]
            else:
                raise Exception(f"API returned status {response.status_code}")
        except Exception as e:
            return f"Perplexity API is currently unavailable. Please configure API access to enable real-time queries. Error: {str(e)[:100]}"


class MockAIClient(AIClientInterface):
    def __init__(self, model_type: AIModelType):
        self.model_type = model_type
        self.brand_name = None
    
    def set_brand_context(self, brand_name: str):
        """Set brand context for this client"""
        self.brand_name = brand_name
    
    def query_model(self, prompt: str) -> str:
        import time
        time.sleep(0.5)
        
        return f"This AI model ({self.model_type.value}) is currently not available. Please configure API access to enable real-time queries."
    


class AIClientService:
    def __init__(self):
        self.clients: Dict[AIModelType, AIClientInterface] = {}
        self.rate_limits: Dict[AIModelType, List[float]] = {}
        
        try:
            openai_client = OpenAIClient()
            self.register_client(AIModelType.CHATGPT, openai_client)
        except ValueError:
            self.register_client(AIModelType.CHATGPT, MockAIClient(AIModelType.CHATGPT))
        
        try:
            anthropic_client = AnthropicClient()
            self.register_client(AIModelType.CLAUDE, anthropic_client)
        except ValueError:
            self.register_client(AIModelType.CLAUDE, MockAIClient(AIModelType.CLAUDE))
        
        try:
            gemini_client = GeminiClient()
            self.register_client(AIModelType.GEMINI, gemini_client)
        except ValueError:
            self.register_client(AIModelType.GEMINI, MockAIClient(AIModelType.GEMINI))
        
        try:
            perplexity_client = PerplexityClient()
            self.register_client(AIModelType.PERPLEXITY, perplexity_client)
        except ValueError:
            self.register_client(AIModelType.PERPLEXITY, MockAIClient(AIModelType.PERPLEXITY))
    
    def register_client(self, model_type: AIModelType, client: AIClientInterface):
        self.clients[model_type] = client
        self.rate_limits[model_type] = []
    
    def query_model(self, model: AIModel, prompt: str, brand_name: str = None) -> AIResponse:
        """Query AI model with prompt"""
        client = self.clients.get(model.type)
        if not client:
            raise ValueError(f"No client registered for model type: {model.type}")
        
        if hasattr(client, 'set_brand_context') and brand_name:
            client.set_brand_context(brand_name)
        
        start_time = time.time()
        response_text = client.query_model(prompt)
        processing_time = int((time.time() - start_time) * 1000)
        
        return AIResponse(
            id=str(uuid.uuid4()),
            model_id=model.id,
            prompt=prompt,
            response_text=response_text,
            timestamp=str(int(time.time())),
            processing_time_ms=processing_time
        )
    
    def query_model_by_name(self, model_name: str, prompt: str, brand_name: str = None) -> str:
        """Query AI model by name and return response text"""
        model_type = AIModelType(model_name.lower())
        if model_type not in self.clients:
            raise ValueError(f"No client registered for {model_type}")
        
        client = self.clients[model_type]
        if hasattr(client, 'set_brand_context') and brand_name:
            client.set_brand_context(brand_name)
        
        response_text = client.query_model(prompt)
        return response_text
    
    async def batch_query_models(self, models: List[str], prompt: str, brand_name: str = None) -> Dict[str, str]:
        """Execute prompt across multiple AI models concurrently"""
        tasks = []
        
        for model_name in models:
            if model_name.lower() in [model_type.value for model_type in self.clients.keys()]:
                task = asyncio.create_task(self._async_query_model(model_name, prompt, brand_name))
                tasks.append((model_name, task))
        
        results = {}
        completed_tasks = await asyncio.gather(*[task for _, task in tasks], return_exceptions=True)
        
        for (model_name, _), result in zip(tasks, completed_tasks):
            if isinstance(result, Exception):
                results[model_name] = f"Error: {str(result)}"
            else:
                results[model_name] = result
        
        return results
    
    async def _async_query_model(self, model_name: str, prompt: str, brand_name: str = None) -> str:
        """Async wrapper for query_model_by_name"""
        return self.query_model_by_name(model_name, prompt, brand_name)
    
    def _check_rate_limit(self, model: AIModel):
        current_time = time.time()
        model_limits = self.rate_limits[model.type]
        
        model_limits[:] = [t for t in model_limits if current_time - t < 60]
        
        if len(model_limits) >= model.rate_limit:
            sleep_time = 60 - (current_time - model_limits[0])
            import time
            time.sleep(sleep_time)
        
        model_limits.append(current_time)
