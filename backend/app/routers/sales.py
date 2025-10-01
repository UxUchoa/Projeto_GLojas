from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import schemas, models
from ..crud import sales as crud_sales
from ..dependencies import get_current_active_user

router = APIRouter(
    prefix="/sales",
    tags=["sales"],
    responses={404: {"description": "Not found"}},
)

@router.get("/", response_model=List[schemas.Sale])
def read_sales(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Lista apenas vendas do usuário autenticado"""
    sales = crud_sales.get_sales(db, user_id=current_user.id, skip=skip, limit=limit)
    return sales

@router.get("/{sale_id}", response_model=schemas.Sale)
def read_sale(
    sale_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Busca venda do usuário autenticado"""
    db_sale = crud_sales.get_sale(db, sale_id=sale_id, user_id=current_user.id)
    if db_sale is None:
        raise HTTPException(status_code=404, detail="Sale not found")
    return db_sale

@router.post("/", response_model=schemas.Sale)
def create_sale(
    sale: schemas.SaleCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Cria venda para o usuário autenticado"""
    return crud_sales.create_sale(db=db, sale=sale, user_id=current_user.id)

@router.put("/{sale_id}", response_model=schemas.Sale)
def update_sale(
    sale_id: int, 
    sale: schemas.SaleCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Atualiza venda do usuário autenticado"""
    db_sale = crud_sales.update_sale(
        db, 
        sale_id=sale_id, 
        sale_update=sale,
        user_id=current_user.id
    )
    if db_sale is None:
        raise HTTPException(status_code=404, detail="Sale not found")
    return db_sale

@router.delete("/{sale_id}")
def delete_sale(
    sale_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Deleta venda do usuário autenticado"""
    success = crud_sales.delete_sale(db, sale_id=sale_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Sale not found")
    return {"message": "Sale deleted successfully"}
