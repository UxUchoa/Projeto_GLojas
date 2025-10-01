from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import schemas, models
from ..crud import suppliers as crud_suppliers
from ..dependencies import get_current_active_user

router = APIRouter(
    prefix="/suppliers",
    tags=["suppliers"],
    responses={404: {"description": "Not found"}},
)

@router.get("/", response_model=List[schemas.Supplier])
def read_suppliers(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Lista apenas fornecedores do usuário autenticado"""
    suppliers = crud_suppliers.get_suppliers(db, user_id=current_user.id, skip=skip, limit=limit)
    return suppliers

@router.get("/{supplier_id}", response_model=schemas.Supplier)
def read_supplier(
    supplier_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Busca fornecedor do usuário autenticado"""
    db_supplier = crud_suppliers.get_supplier(db, supplier_id=supplier_id, user_id=current_user.id)
    if db_supplier is None:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return db_supplier

@router.post("/", response_model=schemas.Supplier)
def create_supplier(
    supplier: schemas.SupplierCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Cria fornecedor para o usuário autenticado"""
    return crud_suppliers.create_supplier(db=db, supplier=supplier, user_id=current_user.id)

@router.put("/{supplier_id}", response_model=schemas.Supplier)
def update_supplier(
    supplier_id: int, 
    supplier: schemas.SupplierCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Atualiza fornecedor do usuário autenticado"""
    db_supplier = crud_suppliers.update_supplier(
        db, 
        supplier_id=supplier_id, 
        supplier_update=supplier,
        user_id=current_user.id
    )
    if db_supplier is None:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return db_supplier

@router.delete("/{supplier_id}")
def delete_supplier(
    supplier_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Deleta fornecedor do usuário autenticado"""
    success = crud_suppliers.delete_supplier(db, supplier_id=supplier_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return {"message": "Supplier deleted successfully"}
