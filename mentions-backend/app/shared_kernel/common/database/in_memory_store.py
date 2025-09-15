from typing import Dict, List, Optional, TypeVar, Generic, Callable
from abc import ABC, abstractmethod
import uuid

T = TypeVar('T')


class Repository(ABC, Generic[T]):
    @abstractmethod
    def save(self, entity: T) -> T:
        pass
    
    @abstractmethod
    def find_by_id(self, entity_id: str) -> Optional[T]:
        pass
    
    @abstractmethod
    def find_all(self) -> List[T]:
        pass
    
    @abstractmethod
    def delete(self, entity_id: str) -> bool:
        pass


class InMemoryRepository(Repository[T]):
    def __init__(self):
        self._data: Dict[str, T] = {}
    
    def save(self, entity: T) -> T:
        entity_id = getattr(entity, 'id', str(uuid.uuid4()))
        if not entity_id:
            entity_id = str(uuid.uuid4())
            setattr(entity, 'id', entity_id)
        
        self._data[entity_id] = entity
        return entity
    
    def find_by_id(self, entity_id: str) -> Optional[T]:
        return self._data.get(entity_id)
    
    def find_all(self) -> List[T]:
        return list(self._data.values())
    
    def delete(self, entity_id: str) -> bool:
        if entity_id in self._data:
            del self._data[entity_id]
            return True
        return False
    
    def find_by_condition(self, condition: Callable[[T], bool]) -> List[T]:
        return [entity for entity in self._data.values() if condition(entity)]
    
    def count(self) -> int:
        return len(self._data)
    
    def clear(self) -> None:
        self._data.clear()


class DatabaseManager:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._repositories = {}
        return cls._instance
    
    def __init__(self):
        if not hasattr(self, '_repositories'):
            self._repositories = {}
    
    def get_repository(self, entity_type: str) -> InMemoryRepository:
        if entity_type not in self._repositories:
            self._repositories[entity_type] = InMemoryRepository()
        return self._repositories[entity_type]
    
    def clear_all(self) -> None:
        for repo in self._repositories.values():
            repo.clear()
