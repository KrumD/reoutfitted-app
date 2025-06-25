from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlmodel import Session, select
import os, uuid, shutil

from app.core.db import get_session
from app.models.clothing_item import ClothingItem

router = APIRouter(prefix="/clothing", tags=["Clothing"])
MEDIA_DIR = "media"

@router.post("/", response_model=ClothingItem)
async def create_item(
    user_id: int  = Form(...),
    category: str = Form(...),
    colour: str   = Form(...),
    size: str     = Form(...),
    fabric: str   = Form(...),
    image: UploadFile | None = File(None),
    session: Session = Depends(get_session)
):
    img_path = None
    if image:
        os.makedirs(MEDIA_DIR, exist_ok=True)
        ext = os.path.splitext(image.filename)[1]
        fname = f"{uuid.uuid4()}{ext}"
        with open(os.path.join(MEDIA_DIR, fname), "wb") as f:
            shutil.copyfileobj(image.file, f)
        img_path = f"/{MEDIA_DIR}/{fname}"

    item = ClothingItem(
        user_id=user_id, category=category, colour=colour,
        size=size, fabric=fabric, image_path=img_path
    )
    session.add(item); session.commit(); session.refresh(item)
    return item

@router.get("/", response_model=list[ClothingItem])
def get_items(session: Session = Depends(get_session)):
    return session.exec(select(ClothingItem)).all()
