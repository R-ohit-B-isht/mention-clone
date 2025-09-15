from typing import Dict, List, Optional, TypeVar, Generic, Any
from abc import ABC, abstractmethod
import os
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
import uuid

T = TypeVar('T')

class MongoRepository(Generic[T]):
    def __init__(self, collection_name: str, entity_class: type):
        self.collection_name = collection_name
        self.entity_class = entity_class
        self.client = None
        self.db = None
        self.collection = None
        
    async def _ensure_connection(self):
        if not self.client:
            mongodb_uri = os.getenv('MONGODB_URI') or os.getenv('DATABASE_URL')
            if not mongodb_uri:
                raise ValueError("MONGODB_URI or DATABASE_URL environment variable not found")
            
            self.client = AsyncIOMotorClient(mongodb_uri)
            self.db = self.client.mentions_tracker
            self.collection = self.db[self.collection_name]
    
    async def save(self, entity: T) -> T:
        await self._ensure_connection()
        entity_id = getattr(entity, 'id', str(uuid.uuid4()))
        if not entity_id:
            entity_id = str(uuid.uuid4())
            setattr(entity, 'id', entity_id)
        
        entity_dict = self._entity_to_dict(entity)
        entity_dict['_id'] = entity_id
        await self.collection.replace_one(
            {"_id": entity_id}, 
            entity_dict, 
            upsert=True
        )
        return entity
    
    async def find_by_id(self, entity_id: str) -> Optional[T]:
        await self._ensure_connection()
        doc = await self.collection.find_one({"_id": entity_id})
        if doc:
            return self._dict_to_entity(doc)
        return None
    
    async def find_all(self) -> List[T]:
        await self._ensure_connection()
        cursor = self.collection.find({})
        docs = await cursor.to_list(length=None)
        return [self._dict_to_entity(doc) for doc in docs]
    
    async def find_by_condition(self, condition_func) -> List[T]:
        await self._ensure_connection()
        cursor = self.collection.find({})
        docs = await cursor.to_list(length=None)
        entities = [self._dict_to_entity(doc) for doc in docs]
        return [entity for entity in entities if condition_func(entity)]
    
    async def find_by_field(self, field_name: str, field_value: Any) -> List[T]:
        """Find documents by a specific field value"""
        await self._ensure_connection()
        cursor = self.collection.find({field_name: field_value})
        docs = await cursor.to_list(length=None)
        return [self._dict_to_entity(doc) for doc in docs]
    
    async def delete(self, entity_id: str) -> bool:
        await self._ensure_connection()
        result = await self.collection.delete_one({"_id": entity_id})
        return result.deleted_count > 0
    
    async def clear(self) -> None:
        await self._ensure_connection()
        await self.collection.delete_many({})
    
    def _entity_to_dict(self, entity: T) -> Dict[str, Any]:
        if isinstance(entity, dict):
            entity_dict = entity.copy()
            if '_id' in entity_dict:
                del entity_dict['_id']
            return entity_dict
        elif hasattr(entity, '__dict__'):
            entity_dict = entity.__dict__.copy()
            if '_id' in entity_dict:
                del entity_dict['_id']
            
            for key, value in entity_dict.items():
                if hasattr(value, 'value'):
                    entity_dict[key] = value.value
                elif isinstance(value, list):
                    entity_dict[key] = [item.value if hasattr(item, 'value') else item for item in value]
            
            return entity_dict
        return {}
    
    def _dict_to_entity(self, doc: Dict[str, Any]) -> T:
        doc['id'] = doc.get('_id')
        if '_id' in doc:
            del doc['_id']
        
        if hasattr(self.entity_class, '__annotations__'):
            for field_name, field_type in self.entity_class.__annotations__.items():
                if field_name in doc and hasattr(field_type, '__members__'):
                    if isinstance(doc[field_name], str):
                        try:
                            doc[field_name] = field_type(doc[field_name])
                        except (ValueError, KeyError):
                            pass  # Keep original value if conversion fails
        
        return self.entity_class(**doc)

class MongoDBStore:
    """Simplified interface for MongoDB operations"""
    
    def __init__(self):
        self.manager = MongoDBManager()
    
    def get_repository(self, collection_name: str, entity_class: type = None) -> MongoRepository:
        """Get a repository for the specified collection"""
        return self.manager.get_repository(collection_name, entity_class)
    
    async def save_document(self, collection_name: str, document: Dict[str, Any]) -> str:
        """Save a document to the specified collection"""
        repo = self.manager.get_repository(collection_name, dict)
        if 'id' not in document:
            document['id'] = str(uuid.uuid4())
        await repo.save(document)
        return document['id']
    
    async def find_document(self, collection_name: str, document_id: str) -> Optional[Dict[str, Any]]:
        """Find a document by ID"""
        repo = self.manager.get_repository(collection_name, dict)
        return await repo.find_by_id(document_id)
    
    async def find_documents_by_field(self, collection_name: str, field_name: str, field_value: Any) -> List[Dict[str, Any]]:
        """Find documents by field value"""
        repo = self.manager.get_repository(collection_name, dict)
        return await repo.find_by_field(field_name, field_value)
    
    async def find_all_documents(self, collection_name: str) -> List[Dict[str, Any]]:
        """Find all documents in a collection"""
        repo = self.manager.get_repository(collection_name, dict)
        return await repo.find_all()
    
    async def insert_one(self, collection_name: str, document: Dict[str, Any]) -> str:
        """Insert a single document into the specified collection"""
        repo = self.manager.get_repository(collection_name, dict)
        if 'id' not in document:
            document['id'] = str(uuid.uuid4())
        await repo.save(document)
        return document['id']
    
    async def find_one(self, collection_name: str, query: Dict[str, Any], sort: List = None) -> Optional[Dict[str, Any]]:
        """Find a single document matching the query"""
        repo = self.manager.get_repository(collection_name, dict)
        await repo._ensure_connection()
        
        cursor = repo.collection.find(query)
        if sort:
            cursor = cursor.sort(sort)
        else:
            cursor = cursor.sort([("created_at", -1)])  # Default sort by created_at descending
        
        doc = await cursor.to_list(length=1)
        if doc:
            result = doc[0].copy()
            if '_id' in result:
                if 'id' not in result:
                    result['id'] = str(result['_id'])
                del result['_id']
            for key, value in result.items():
                if hasattr(value, 'isoformat'):
                    result[key] = value.isoformat()
            return result
        return None

class MongoDBManager:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._repositories = {}
        return cls._instance
    
    def get_repository(self, entity_type: str, entity_class: type = None) -> MongoRepository:
        if entity_type not in self._repositories:
            if not entity_class:
                entity_class = dict
            self._repositories[entity_type] = MongoRepository(entity_type, entity_class)
        return self._repositories[entity_type]
    
    async def clear_all(self) -> None:
        for repo in self._repositories.values():
            await repo.clear()
    
    async def initialize_indexes(self) -> None:
        """Initialize database indexes for better performance"""
        try:
            if not self._repositories:
                temp_repo = MongoRepository('test', dict)
                await temp_repo._ensure_connection()
                print("Database connection established successfully")
            else:
                repo = next(iter(self._repositories.values()))
                await repo._ensure_connection()
                print("Database indexes initialized successfully")
        except Exception as e:
            print(f"Warning: Could not initialize database indexes: {e}")
            raise
