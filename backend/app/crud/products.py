from sqlalchemy.orm import Session
from .. import models, schemas

def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Product).offset(skip).limit(limit).all()

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(
        name=product.name,
        description=product.description,
        price=product.price,
        cost=product.cost,
        sku=product.sku,
        category=product.category,
        stock=product.stock,
        images=product.images,
        is_active=product.is_active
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

def update_product(db: Session, product_id: int, product_update: schemas.ProductCreate):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    
    for key, value in product_update.dict(exclude_unset=True).items():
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

def delete_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    db.delete(db_product)
    db.commit()
    return db_product 