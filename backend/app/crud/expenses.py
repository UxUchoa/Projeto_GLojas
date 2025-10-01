from sqlalchemy.orm import Session
from .. import models, schemas
from typing import List

def get_expenses(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[models.Expense]:
    """Lista apenas despesas do usuário autenticado"""
    return db.query(models.Expense).filter(
        models.Expense.user_id == user_id
    ).offset(skip).limit(limit).all()

def get_expense(db: Session, expense_id: int, user_id: int) -> models.Expense:
    """Busca despesa filtrando por user_id para garantir ownership"""
    return db.query(models.Expense).filter(
        models.Expense.id == expense_id,
        models.Expense.user_id == user_id
    ).first()

def create_expense(db: Session, expense: schemas.ExpenseCreate, user_id: int) -> models.Expense:
    """Cria despesa associada ao usuário autenticado"""
    expense_data = expense.dict()
    expense_data['user_id'] = user_id
    db_expense = models.Expense(**expense_data)
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

def update_expense(db: Session, expense_id: int, expense_update: schemas.ExpenseCreate, user_id: int) -> models.Expense:
    """Atualiza despesa verificando ownership"""
    db_expense = get_expense(db, expense_id, user_id)
    if not db_expense:
        return None
    
    for key, value in expense_update.dict().items():
        setattr(db_expense, key, value)
    
    db.commit()
    db.refresh(db_expense)
    return db_expense

def delete_expense(db: Session, expense_id: int, user_id: int) -> bool:
    """Deleta despesa verificando ownership"""
    db_expense = get_expense(db, expense_id, user_id)
    if db_expense:
        db.delete(db_expense)
        db.commit()
        return True
    return False
