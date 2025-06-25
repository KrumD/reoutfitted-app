from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from app.core.db import get_session
from app.models.outfit import Outfit, OutfitItemLink
from app.models.clothing_item import ClothingItem
from app.schemas.outfit import OutfitCreate, OutfitRead
from typing import List

router = APIRouter(prefix="/outfits", tags=["Outfits"])

@router.post("/", response_model=OutfitRead)
def create_outfit(outfit: OutfitCreate, session: Session = Depends(get_session)):
    db_outfit = Outfit(
        user_id=outfit.user_id,
        event_tag=outfit.event_tag,
        weather_tag=outfit.weather_tag,
        liked=outfit.liked,
        is_public=outfit.is_public,
        geo_bucket=outfit.geo_bucket,
    )
    session.add(db_outfit)
    session.commit()
    session.refresh(db_outfit)

    # Linke Kleidungsteile zu Outfit
    for item_id in outfit.clothing_item_ids:
        link = OutfitItemLink(outfit_id=db_outfit.id, clothing_item_id=item_id)
        session.add(link)

    session.commit()

    return OutfitRead(
        id=db_outfit.id,
        user_id=db_outfit.user_id,
        created_at=db_outfit.created_at,
        event_tag=db_outfit.event_tag,
        weather_tag=db_outfit.weather_tag,
        liked=db_outfit.liked,
        is_public=db_outfit.is_public,
        geo_bucket=db_outfit.geo_bucket,
        clothing_item_ids=outfit.clothing_item_ids
    )

@router.get("/", response_model=List[OutfitRead])
def get_outfits(session: Session = Depends(get_session)):
    outfits = session.exec(select(Outfit)).all()
    results = []
    for outfit in outfits:
        item_ids = [
            link.clothing_item_id
            for link in session.exec(select(OutfitItemLink).where(OutfitItemLink.outfit_id == outfit.id)).all()
        ]
        results.append(OutfitRead(
            id=outfit.id,
            user_id=outfit.user_id,
            created_at=outfit.created_at,
            event_tag=outfit.event_tag,
            weather_tag=outfit.weather_tag,
            liked=outfit.liked,
            is_public=outfit.is_public,
            geo_bucket=outfit.geo_bucket,
            clothing_item_ids=item_ids
        ))
    return results
