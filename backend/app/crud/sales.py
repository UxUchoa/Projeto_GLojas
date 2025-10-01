from sqlalchemy.orm import Session, joinedload
from .. import models, schemas
from typing import List
from fastapi import HTTPException

def get_sales(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[models.Sale]:
    """Lista apenas vendas do usuário autenticado"""
    return db.query(models.Sale)\
        .options(
            joinedload(models.Sale.items).joinedload(models.SaleItem.product),
            joinedload(models.Sale.items).joinedload(models.SaleItem.variation),
            joinedload(models.Sale.seller)
        )\
        .filter(models.Sale.seller_id == user_id)\
        .offset(skip).limit(limit).all()

def get_sale(db: Session, sale_id: int, user_id: int) -> models.Sale:
    """Busca venda filtrando por user_id para garantir ownership"""
    return db.query(models.Sale)\
        .options(
            joinedload(models.Sale.items).joinedload(models.SaleItem.product),
            joinedload(models.Sale.items).joinedload(models.SaleItem.variation),
            joinedload(models.Sale.seller)
        )\
        .filter(
            models.Sale.id == sale_id,
            models.Sale.seller_id == user_id
        ).first()

def create_sale(db: Session, sale: schemas.SaleCreate, user_id: int) -> models.Sale:
    """Cria venda para o usuário autenticado, verificando estoque apenas dos produtos do usuário"""
    
    # Primeiro, verificar se há estoque suficiente para todos os produtos
    for item_data in sale.items:
        # Buscar produto verificando que pertence ao usuário
        product = db.query(models.Product).filter(
            models.Product.id == item_data.product_id,
            models.Product.user_id == user_id
        ).first()
        
        if not product:
            raise HTTPException(
                status_code=404, 
                detail=f"Produto com ID {item_data.product_id} não encontrado ou não pertence ao usuário"
            )
        
        # Verificar estoque do produto principal
        available_stock = product.stock
        
        # Se há variação, verificar estoque da variação
        if item_data.variation_id:
            variation = db.query(models.ProductVariation).filter(
                models.ProductVariation.id == item_data.variation_id
            ).first()
            if not variation:
                raise HTTPException(
                    status_code=404, 
                    detail=f"Variação com ID {item_data.variation_id} não encontrada"
                )
            if variation.stock is not None:
                available_stock = variation.stock
        
        # Verificar se há estoque suficiente
        if available_stock < item_data.quantity:
            product_name = product.name
            if item_data.variation_id:
                variation_info = f" (Variação: {variation.type} - {variation.value})"
                product_name += variation_info
            raise HTTPException(
                status_code=400, 
                detail=f"Estoque insuficiente para {product_name}. Disponível: {available_stock}, Solicitado: {item_data.quantity}"
            )
    
    # Se chegou até aqui, todos os produtos têm estoque suficiente
    # Criar a venda
    sale_data = {
        'seller_id': user_id,  # Força o seller_id ser o usuário autenticado
        'total': sale.total,
        'discount': sale.discount,
        'payment_method': sale.payment_method,
        'status': sale.status,
        'receipt_sent': sale.receipt_sent,
    }
    
    db_sale = models.Sale(**sale_data)
    db.add(db_sale)
    db.flush()  # Para obter o ID da venda
    
    # Adicionar os itens da venda e reduzir o estoque
    for item_data in sale.items:
        # Criar item da venda
        db_item = models.SaleItem(
            sale_id=db_sale.id,
            product_id=item_data.product_id,
            variation_id=item_data.variation_id,
            quantity=item_data.quantity,
            unit_price=item_data.unit_price,
            total=item_data.total,
        )
        db.add(db_item)
        
        # Reduzir estoque
        product = db.query(models.Product).filter(
            models.Product.id == item_data.product_id,
            models.Product.user_id == user_id
        ).first()
        
        if item_data.variation_id:
            # Se há variação, reduzir estoque da variação
            variation = db.query(models.ProductVariation).filter(
                models.ProductVariation.id == item_data.variation_id
            ).first()
            if variation.stock is not None:
                variation.stock -= item_data.quantity
            else:
                # Se a variação não tem estoque próprio, reduzir do produto principal
                product.stock -= item_data.quantity
        else:
            # Reduzir estoque do produto principal
            product.stock -= item_data.quantity
    
    db.commit()
    
    # Recarregar a venda com todas as relações
    return db.query(models.Sale)\
        .options(
            joinedload(models.Sale.items).joinedload(models.SaleItem.product),
            joinedload(models.Sale.items).joinedload(models.SaleItem.variation),
            joinedload(models.Sale.seller)
        )\
        .filter(models.Sale.id == db_sale.id).first()

def update_sale(db: Session, sale_id: int, sale_update: schemas.SaleCreate, user_id: int) -> models.Sale:
    """Atualiza venda verificando ownership"""
    db_sale = get_sale(db, sale_id, user_id)
    if not db_sale:
        return None
    
    # Atualizar dados da venda
    for key, value in sale_update.dict(exclude={'items'}).items():
        setattr(db_sale, key, value)
    
    # Remover itens antigos
    db.query(models.SaleItem).filter(models.SaleItem.sale_id == sale_id).delete()
    
    # Adicionar novos itens
    for item_data in sale_update.items:
        db_item = models.SaleItem(
            sale_id=db_sale.id,
            product_id=item_data.product_id,
            variation_id=item_data.variation_id,
            quantity=item_data.quantity,
            unit_price=item_data.unit_price,
            total=item_data.total,
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_sale)
    return db_sale

def delete_sale(db: Session, sale_id: int, user_id: int) -> bool:
    """Deleta venda verificando ownership"""
    db_sale = get_sale(db, sale_id, user_id)
    if not db_sale:
        return False
    
    # Primeiro deletar os itens da venda
    db.query(models.SaleItem).filter(models.SaleItem.sale_id == sale_id).delete()
    
    # Depois deletar a venda
    db.delete(db_sale)
    db.commit()
    return True
