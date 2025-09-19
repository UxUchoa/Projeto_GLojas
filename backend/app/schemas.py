from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
from .models import RoleEnum

# Base Schemas
class ProductVariationBase(BaseModel):
    type: str
    value: str
    price: Optional[float] = None
    stock: Optional[int] = None

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    cost: float
    sku: str
    category: str
    stock: int
    images: Optional[str] = None
    is_active: bool = True



class SupplierBase(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    cnpj: Optional[str] = None
    contact: str
    street: Optional[str] = None
    number: Optional[str] = None
    complement: Optional[str] = None
    neighborhood: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    
class SaleItemBase(BaseModel):
    product_id: int
    variation_id: Optional[int] = None
    quantity: int
    unit_price: float
    total: float

class SaleBase(BaseModel):
    seller_id: int
    total: float
    discount: Optional[float] = 0
    payment_method: str
    status: str
    receipt_sent: Optional[bool] = False

class ExpenseBase(BaseModel):
    description: str
    category: str
    amount: float
    date: datetime
    supplier_id: Optional[int] = None

class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: RoleEnum

# Create Schemas
class ProductVariationCreate(ProductVariationBase):
    pass

class ProductCreate(ProductBase):
    variations: List[ProductVariationCreate] = []



class SupplierCreate(SupplierBase):
    pass

class SaleCreate(SaleBase):
    items: List[SaleItemBase]

class ExpenseCreate(ExpenseBase):
    pass

class UserCreate(UserBase):
    password: str

# Full Schemas (for reading from DB)
class ProductVariation(ProductVariationBase):
    id: int
    product_id: int

    class Config:
        from_attributes = True

class Product(ProductBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    variations: List[ProductVariation] = []

    class Config:
        from_attributes = True



class Supplier(SupplierBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
        
class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class SaleItem(SaleItemBase):
    id: int
    sale_id: int
    product: Optional[Product] = None
    variation: Optional[ProductVariation] = None

    class Config:
        from_attributes = True

class Sale(SaleBase):
    id: int
    created_at: datetime
    items: List[SaleItem] = []
    seller: Optional[User] = None

    class Config:
        from_attributes = True

class Expense(ExpenseBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
