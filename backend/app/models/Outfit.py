from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime

class OutfitItemLink(SQLModel, table=True):
    outfit_id: Optional[int] = Field(default=None, foreign_key="outfit.id", primary_key=True)
    clothing_item_id: Optional[int] = Field(default=None, foreign_key="clothingitem.id", primary_key=True)

class Outfit(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int
    created_at: datetime = Field(default_factory=datetime.utcnow)
    event_tag: Optional[str] = None
    weather_tag: Optional[str] = None
    liked: Optional[bool] = False
    is_public: Optional[bool] = False
    geo_bucket: Optional[str] = None

    clothing_items: List["ClothingItem"] = Relationship(back_populates="outfits", link_model=OutfitItemLink)
