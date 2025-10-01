from pydantic import BaseModel, EmailStr, field_validator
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
    images: Optional[List[str]] = []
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
    
    @field_validator('images', mode='before')
    @classmethod
    def convert_images_for_db(cls, v):
        """Garante que images seja uma lista antes de processar"""
        if isinstance(v, str):
            return v.split(',') if v else []
        elif v is None or v == '':
            return []
        return v  # Já é uma lista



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

    @field_validator('images', mode='before')
    @classmethod
    def convert_images_to_list(cls, v):
        """Converte images de string (do banco) para lista (para a API)"""
        if isinstance(v, str):
            return v.split(',') if v else []
        elif v is None or v == '':
            return []
        return v  # Já é uma lista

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
    is_verified: bool = False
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

# ==============================================
# SCHEMAS DE AUTENTICAÇÃO
# ==============================================

class UserRegister(BaseModel):
    """Schema para registro de novo usuário"""
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    """Schema para login"""
    email: EmailStr
    password: str

class VerifyEmail(BaseModel):
    """Schema para verificação de email"""
    email: EmailStr
    otp_code: str

class ResendOTP(BaseModel):
    """Schema para reenviar OTP"""
    email: EmailStr

class ForgotPassword(BaseModel):
    """Schema para solicitar reset de senha"""
    email: EmailStr

class ResetPassword(BaseModel):
    """Schema para resetar senha"""
    email: EmailStr
    reset_token: str
    new_password: str

class Token(BaseModel):
    """Schema para resposta de token JWT"""
    access_token: str
    token_type: str
    user: User

class ChangePassword(BaseModel):
    """Schema para mudar senha (usuário logado)"""
    current_password: str
    new_password: str
