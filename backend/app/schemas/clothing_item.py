from typing import Optional
from datetime import date
from pydantic import BaseModel

class ClothingItemCreate(BaseModel):
    user_id: int
    category: str
    colour: str
    size: str
    fabric: str
    fit: Optional[str] = None
    style_tag: Optional[str] = None
    purchase_date: Optional[date] = None
    brand: Optional[str] = None
    care: Optional[str] = None
    price: Optional[float] = None

class ClothingItemRead(ClothingItemCreate):
    id: int
