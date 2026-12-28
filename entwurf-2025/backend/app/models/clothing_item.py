from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import date

class ClothingItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int
    category: str
    colour: str
    size: str
    fabric: str
    image_path: Optional[str] = None

    fit: Optional[str] = None
    style_tag: Optional[str] = None
    purchase_date: Optional[date] = None
    brand: Optional[str] = None
    care: Optional[str] = None
    price: Optional[float] = None
