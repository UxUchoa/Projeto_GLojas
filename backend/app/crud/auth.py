"""
Funções CRUD para autenticação
"""
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from .. import models, schemas
from ..auth_utils import (
    get_password_hash,
    verify_password,
    generate_otp,
    generate_reset_token,
    validate_password_strength
)

# ==============================================
# USUÁRIOS
# ==============================================

def get_user_by_email(db: Session, email: str) -> Optional[models.User]:
    """Busca usuário por email"""
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_id(db: Session, user_id: int) -> Optional[models.User]:
    """Busca usuário por ID"""
    return db.query(models.User).filter(models.User.id == user_id).first()

def create_user(db: Session, user_data: schemas.UserRegister) -> models.User:
    """
    Cria um novo usuário
    Retorna: Usuário criado ou levanta exceção se email já existe
    """
    # Verificar se email já existe
    existing_user = get_user_by_email(db, user_data.email)
    if existing_user:
        raise ValueError("Email já cadastrado")
    
    # Validar senha
    is_valid, error_msg = validate_password_strength(user_data.password)
    if not is_valid:
        raise ValueError(error_msg)
    
    # Criar usuário
    hashed_password = get_password_hash(user_data.password)
    db_user = models.User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hashed_password,
        role=models.RoleEnum.vendedor,  # Padrão: vendedor
        is_active=True,
        is_verified=False  # Precisa verificar email
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, email: str, password: str) -> Optional[models.User]:
    """
    Autentica um usuário
    Retorna: Usuário se credenciais válidas, None caso contrário
    """
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    if not user.is_active:
        return None
    return user

def update_user_verified_status(db: Session, user_id: int, is_verified: bool):
    """Atualiza status de verificação do usuário"""
    user = get_user_by_id(db, user_id)
    if user:
        user.is_verified = is_verified
        db.commit()
        db.refresh(user)
    return user

def update_user_password(db: Session, user_id: int, new_password: str):
    """Atualiza senha do usuário"""
    user = get_user_by_id(db, user_id)
    if user:
        # Validar nova senha
        is_valid, error_msg = validate_password_strength(new_password)
        if not is_valid:
            raise ValueError(error_msg)
        
        user.hashed_password = get_password_hash(new_password)
        db.commit()
        db.refresh(user)
    return user

# ==============================================
# VERIFICAÇÃO DE EMAIL (OTP)
# ==============================================

def create_email_verification(db: Session, user_id: int) -> str:
    """
    Cria um novo código OTP para verificação de email
    Retorna: Código OTP gerado
    """
    # Invalidar OTPs anteriores deste usuário
    db.query(models.EmailVerification).filter(
        models.EmailVerification.user_id == user_id,
        models.EmailVerification.is_used == False
    ).update({"is_used": True})
    
    # Gerar novo OTP
    otp_code = generate_otp(6)
    expires_at = datetime.utcnow() + timedelta(minutes=10)  # Expira em 10 minutos
    
    verification = models.EmailVerification(
        user_id=user_id,
        otp_code=otp_code,
        expires_at=expires_at,
        is_used=False
    )
    
    db.add(verification)
    db.commit()
    db.refresh(verification)
    
    return otp_code

def verify_email_otp(db: Session, email: str, otp_code: str) -> bool:
    """
    Verifica um código OTP
    Retorna: True se válido, False caso contrário
    """
    # Buscar usuário
    user = get_user_by_email(db, email)
    if not user:
        return False
    
    # Buscar OTP válido
    verification = db.query(models.EmailVerification).filter(
        models.EmailVerification.user_id == user.id,
        models.EmailVerification.otp_code == otp_code,
        models.EmailVerification.is_used == False,
        models.EmailVerification.expires_at > datetime.utcnow()
    ).first()
    
    if not verification:
        return False
    
    # Marcar OTP como usado
    verification.is_used = True
    
    # Marcar usuário como verificado
    user.is_verified = True
    
    db.commit()
    return True

# ==============================================
# RESET DE SENHA
# ==============================================

def create_password_reset(db: Session, user_id: int) -> str:
    """
    Cria um código OTP para reset de senha
    Retorna: Código OTP de 6 dígitos
    """
    # Invalidar tokens anteriores deste usuário
    db.query(models.PasswordReset).filter(
        models.PasswordReset.user_id == user_id,
        models.PasswordReset.is_used == False
    ).update({"is_used": True})
    
    # Gerar novo OTP de 6 dígitos (igual ao de verificação de email)
    reset_token = generate_otp(6)
    expires_at = datetime.utcnow() + timedelta(minutes=10)  # Expira em 10 minutos
    
    password_reset = models.PasswordReset(
        user_id=user_id,
        reset_token=reset_token,
        expires_at=expires_at,
        is_used=False
    )
    
    db.add(password_reset)
    db.commit()
    db.refresh(password_reset)
    
    return reset_token

def verify_reset_token(db: Session, email: str, reset_token: str) -> Optional[models.User]:
    """
    Verifica um token de reset de senha
    Retorna: Usuário se token válido, None caso contrário
    """
    # Buscar usuário
    user = get_user_by_email(db, email)
    if not user:
        return None
    
    # Buscar token válido
    reset = db.query(models.PasswordReset).filter(
        models.PasswordReset.user_id == user.id,
        models.PasswordReset.reset_token == reset_token,
        models.PasswordReset.is_used == False,
        models.PasswordReset.expires_at > datetime.utcnow()
    ).first()
    
    if not reset:
        return None
    
    # Marcar token como usado
    reset.is_used = True
    db.commit()
    
    return user
