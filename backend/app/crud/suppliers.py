from sqlalchemy.orm import Session
from .. import models, schemas
from typing import List

def get_suppliers(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[models.Supplier]:
    """Lista apenas fornecedores do usuário autenticado"""
    return db.query(models.Supplier).filter(
        models.Supplier.user_id == user_id
    ).offset(skip).limit(limit).all()

def get_supplier(db: Session, supplier_id: int, user_id: int) -> models.Supplier:
    """Busca fornecedor filtrando por user_id para garantir ownership"""
    return db.query(models.Supplier).filter(
        models.Supplier.id == supplier_id,
        models.Supplier.user_id == user_id
    ).first()

def create_supplier(db: Session, supplier: schemas.SupplierCreate, user_id: int) -> models.Supplier:
    """Cria fornecedor associado ao usuário autenticado"""
    supplier_data = supplier.dict()
    supplier_data['user_id'] = user_id
    db_supplier = models.Supplier(**supplier_data)
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier

def update_supplier(db: Session, supplier_id: int, supplier_update: schemas.SupplierCreate, user_id: int) -> models.Supplier:
    """Atualiza fornecedor verificando ownership"""
    db_supplier = get_supplier(db, supplier_id, user_id)
    if not db_supplier:
        return None
    
    for key, value in supplier_update.dict().items():
        setattr(db_supplier, key, value)
    
    db.commit()
    db.refresh(db_supplier)
    return db_supplier

def delete_supplier(db: Session, supplier_id: int, user_id: int) -> bool:
    """Deleta fornecedor verificando ownership"""
    db_supplier = get_supplier(db, supplier_id, user_id)
    if db_supplier:
        db.delete(db_supplier)
        db.commit()
        return True
    return False
