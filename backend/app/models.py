from sqlalchemy import (
    Boolean, Column, ForeignKey, Integer, String, Float, DateTime, Enum as SQLAlchemyEnum
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from .database import Base

class RoleEnum(enum.Enum):
    admin = "admin"
    vendedor = "vendedor"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(SQLAlchemyEnum(RoleEnum))
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)  # Email verificado
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships - cada usuário tem seus próprios dados
    products = relationship("Product", back_populates="user")
    suppliers = relationship("Supplier", back_populates="user")
    expenses = relationship("Expense", back_populates="user")
    sales = relationship("Sale", back_populates="seller")

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    price = Column(Float)
    cost = Column(Float)
    sku = Column(String, index=True)
    category = Column(String)
    stock = Column(Integer)
    images = Column(String) # Store as comma-separated URLs or JSON string
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Cada produto pertence a um usuário
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    user = relationship("User", back_populates="products")
    variations = relationship("ProductVariation", back_populates="product")

class ProductVariation(Base):
    __tablename__ = "product_variations"
    id = Column(Integer, primary_key=True, index=True)
    type = Column(String) # 'cor', 'tamanho', 'modelo'
    value = Column(String)
    price = Column(Float, nullable=True)
    stock = Column(Integer, nullable=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    
    product = relationship("Product", back_populates="variations")



class Supplier(Base):
    __tablename__ = "suppliers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    cnpj = Column(String, nullable=True)
    contact = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    street = Column(String, nullable=True)
    number = Column(String, nullable=True)
    complement = Column(String, nullable=True)
    neighborhood = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state = Column(String, nullable=True)
    zip_code = Column(String, nullable=True)
    
    # Cada fornecedor pertence a um usuário
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    user = relationship("User", back_populates="suppliers")

class Sale(Base):
    __tablename__ = "sales"
    id = Column(Integer, primary_key=True, index=True)
    total = Column(Float)
    discount = Column(Float, default=0)
    payment_method = Column(String) # 'dinheiro', 'cartao_debito', etc.
    status = Column(String) # 'pending', 'completed', 'cancelled'
    receipt_sent = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    seller_id = Column(Integer, ForeignKey("users.id"))

    seller = relationship("User", back_populates="sales")
    items = relationship("SaleItem", back_populates="sale")

class SaleItem(Base):
    __tablename__ = "sale_items"
    id = Column(Integer, primary_key=True, index=True)
    quantity = Column(Integer)
    unit_price = Column(Float)
    total = Column(Float)
    
    sale_id = Column(Integer, ForeignKey("sales.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    variation_id = Column(Integer, ForeignKey("product_variations.id"), nullable=True)

    sale = relationship("Sale", back_populates="items")
    product = relationship("Product")
    variation = relationship("ProductVariation")

class Expense(Base):
    __tablename__ = "expenses"
    id = Column(Integer, primary_key=True, index=True)
    description = Column(String)
    category = Column(String)
    amount = Column(Float)
    date = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=True)
    
    # Cada despesa pertence a um usuário
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    user = relationship("User", back_populates="expenses")

class EmailVerification(Base):
    """Armazena códigos OTP para verificação de email"""
    __tablename__ = "email_verifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    otp_code = Column(String, index=True)  # Código de 6 dígitos
    expires_at = Column(DateTime(timezone=True))  # Expira em 10 minutos
    is_used = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class PasswordReset(Base):
    """Armazena tokens para reset de senha"""
    __tablename__ = "password_resets"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    reset_token = Column(String, unique=True, index=True)  # Token único
    expires_at = Column(DateTime(timezone=True))  # Expira em 1 hora
    is_used = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
