from sqlalchemy.orm import Session
from .. import models, schemas

def get_product(db: Session, product_id: int, user_id: int):
    """Busca produto filtrando por user_id para garantir ownership"""
    return db.query(models.Product).filter(
        models.Product.id == product_id,
        models.Product.user_id == user_id
    ).first()

def get_products(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    """Lista apenas produtos do usuário autenticado"""
    return db.query(models.Product).filter(
        models.Product.user_id == user_id
    ).offset(skip).limit(limit).all()

def create_product(db: Session, product: schemas.ProductCreate, user_id: int):
    """Cria produto associado ao usuário autenticado"""
    images_str = ",".join(product.images) if product.images else None
    db_product = models.Product(
        name=product.name,
        description=product.description,
        price=product.price,
        cost=product.cost,
        sku=product.sku,
        category=product.category,
        stock=product.stock,
        images=images_str,
        is_active=product.is_active,
        user_id=user_id  # Associa ao usuário
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    # Handle variations if any
    for var_data in product.variations:
        db_variation = models.ProductVariation(**var_data.dict(), product_id=db_product.id)
        db.add(db_variation)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product_update: schemas.ProductCreate, user_id: int):
    """Atualiza produto verificando ownership"""
    db_product = get_product(db, product_id, user_id)
    if not db_product:
        return None
    
    update_data = product_update.dict(exclude_unset=True)
    if 'images' in update_data and update_data['images'] is not None:
        update_data['images'] = ",".join(update_data['images'])

    for key, value in update_data.items():
        if key != 'variations':
            setattr(db_product, key, value)
    
    # Simple variation handling: clear and create new ones
    # A more complex logic would be needed for partial updates
    db.query(models.ProductVariation).filter(models.ProductVariation.product_id == product_id).delete()
    for var_data in product_update.variations:
        db_variation = models.ProductVariation(**var_data.dict(), product_id=db_product.id)
        db.add(db_variation)

    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int, user_id: int):
    """Deleta produto verificando ownership"""
    db_product = get_product(db, product_id, user_id)
    if not db_product:
        return None
    db.delete(db_product)
    db.commit()
    return db_product 