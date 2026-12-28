from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

class OutfitCreate(BaseModel):
    user_id: int
    clothing_item_ids: List[int]
    event_tag: Optional[str] = None
    weather_tag: Optional[str] = None
    liked: Optional[bool] = False
    is_public: Optional[bool] = False
    geo_bucket: Optional[str] = None

class OutfitRead(BaseModel):
    id: int
    user_id: int
    created_at: datetime
    event_tag: Optional[str]
    weather_tag: Optional[str]
    liked: Optional[bool]
    is_public: Optional[bool]
    geo_bucket: Optional[str]
    clothing_item_ids: List[int]
