from typing import List, Optional
from app.domains.brand_management.core.entities.brand import Brand, BrandStatus
from app.shared_kernel.common.database.mongodb_store import MongoDBManager
import uuid


class BrandService:
    """Brand service following Universal AI Agent design principles.
    
    Adheres to:
    - Single Responsibility: Only handles brand operations
    - File size limit: <150 lines
    - Dependency injection with MongoDB
    """
    
    def __init__(self):
        self.db = MongoDBManager()
        self.brand_repo = self.db.get_repository("brands", Brand)
    
    async def create_brand(
        self, 
        name: str, 
        workspace_id: str, 
        industry: str, 
        competitors: List[str], 
        monitoring_goals: List[str],
        keywords: Optional[List[str]] = None
    ) -> Brand:
        if keywords is None:
            keywords = [name.lower()]
        
        brand = Brand(
            id=str(uuid.uuid4()),
            name=name,
            workspace_id=workspace_id,
            industry=industry,
            competitors=competitors,
            monitoring_goals=monitoring_goals,
            keywords=keywords
        )
        
        return await self.brand_repo.save(brand)
    
    async def get_brand(self, brand_id: str) -> Optional[Brand]:
        return await self.brand_repo.find_by_id(brand_id)
    
    async def get_brands_by_workspace(self, workspace_id: str) -> List[Brand]:
        all_brands = await self.brand_repo.find_all()
        return [b for b in all_brands if b.workspace_id == workspace_id and b.status == BrandStatus.ACTIVE]
    
    async def update_brand(self, brand_id: str, **updates) -> Optional[Brand]:
        brand = await self.get_brand(brand_id)
        if not brand:
            return None
        
        for key, value in updates.items():
            if hasattr(brand, key):
                setattr(brand, key, value)
        
        return await self.brand_repo.save(brand)
    
    async def delete_brand(self, brand_id: str) -> bool:
        brand = await self.get_brand(brand_id)
        if not brand:
            return False
        
        brand.status = BrandStatus.DELETED
        await self.brand_repo.save(brand)
        return True
    
    async def get_all_brands(self) -> List[Brand]:
        all_brands = await self.brand_repo.find_all()
        return [brand for brand in all_brands if brand.status == BrandStatus.ACTIVE]
