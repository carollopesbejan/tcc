from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

import models
from database import SessionLocal
from schemas import FoodItem, FoodItemCreate


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


router = APIRouter(prefix="/items", tags=["items"])

NOT_FOUND = {404: {"description": "Alimento não encontrado"}}


def _get_or_404(db: Session, item_id: int) -> models.FoodItemDB:
    item = db.get(models.FoodItemDB, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Alimento não encontrado")
    return item


# Rotas em `def` (não `async def`): o SQLAlchemy é síncrono, e assim o
# FastAPI roda cada requisição numa thread sem travar o servidor.


@router.get("", response_model=list[FoodItem], summary="Lista todos os alimentos")
def list_items(db: Session = Depends(get_db)):
    return db.query(models.FoodItemDB).order_by(models.FoodItemDB.expiryDate).all()


@router.get("/{item_id}", response_model=FoodItem, responses=NOT_FOUND)
def get_item(item_id: int, db: Session = Depends(get_db)):
    return _get_or_404(db, item_id)


@router.post(
    "",
    response_model=FoodItem,
    status_code=status.HTTP_201_CREATED,
    summary="Adiciona um alimento",
)
def create_item(item: FoodItemCreate, db: Session = Depends(get_db)):
    db_item = models.FoodItemDB(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.put("/{item_id}", response_model=FoodItem, responses=NOT_FOUND)
def update_item(item_id: int, item: FoodItemCreate, db: Session = Depends(get_db)):
    db_item = _get_or_404(db, item_id)
    for field, value in item.model_dump().items():
        setattr(db_item, field, value)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.delete(
    "/{item_id}", status_code=status.HTTP_204_NO_CONTENT, responses=NOT_FOUND
)
def delete_item(item_id: int, db: Session = Depends(get_db)):
    db_item = _get_or_404(db, item_id)
    db.delete(db_item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
