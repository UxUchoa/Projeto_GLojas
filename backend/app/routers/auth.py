"""
Router para autenticação e gerenciamento de usuários
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta

from .. import schemas, models
from ..crud import auth as crud_auth
from ..database import get_db
from ..auth_utils import create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from ..email_service import send_verification_email, send_password_reset_email

router = APIRouter(
    prefix="/auth",
    tags=["auth"],
    responses={404: {"description": "Not found"}},
)

# ==============================================
# REGISTRO E VERIFICAÇÃO
# ==============================================

@router.post("/register", response_model=schemas.User, status_code=status.HTTP_201_CREATED)
def register_user(user_data: schemas.UserRegister, db: Session = Depends(get_db)):
    """
    Registra um novo usuário e envia código OTP por email
    """
    try:
        # Criar usuário
        new_user = crud_auth.create_user(db, user_data)
        
        # Gerar OTP
        otp_code = crud_auth.create_email_verification(db, new_user.id)
        
        # Enviar email com OTP
        send_verification_email(new_user.email, otp_code, new_user.name)
        
        return new_user
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro ao registrar usuário: {str(e)}"
        )

@router.post("/verify-email")
def verify_email(verification: schemas.VerifyEmail, db: Session = Depends(get_db)):
    """
    Verifica o email do usuário com o código OTP
    """
    is_valid = crud_auth.verify_email_otp(db, verification.email, verification.otp_code)
    
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Código OTP inválido ou expirado"
        )
    
    return {"message": "Email verificado com sucesso!"}

@router.post("/resend-otp")
def resend_otp(data: schemas.ResendOTP, db: Session = Depends(get_db)):
    """
    Reenvia o código OTP para o email do usuário
    """
    # Buscar usuário
    user = crud_auth.get_user_by_email(db, data.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuário não encontrado"
        )
    
    if user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email já verificado"
        )
    
    # Gerar novo OTP
    otp_code = crud_auth.create_email_verification(db, user.id)
    
    # Enviar email
    send_verification_email(user.email, otp_code, user.name)
    
    return {"message": "Código OTP reenviado com sucesso!"}

# ==============================================
# LOGIN
# ==============================================

@router.post("/login", response_model=schemas.Token)
def login(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    """
    Faz login e retorna um token JWT
    """
    # Autenticar usuário
    user = crud_auth.authenticate_user(db, credentials.email, credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verificar se o email foi verificado
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email não verificado. Por favor, verifique seu email antes de fazer login."
        )
    
    # Criar token JWT
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

# ==============================================
# RECUPERAÇÃO DE SENHA
# ==============================================

@router.post("/forgot-password")
def forgot_password(data: schemas.ForgotPassword, db: Session = Depends(get_db)):
    """
    Envia email com token para reset de senha
    """
    # Buscar usuário
    user = crud_auth.get_user_by_email(db, data.email)
    
    # Por segurança, sempre retorna sucesso (não revela se o email existe)
    if not user:
        return {"message": "Se o email existir, você receberá instruções para recuperação de senha"}
    
    # Gerar token de reset
    reset_token = crud_auth.create_password_reset(db, user.id)
    
    # Enviar email
    send_password_reset_email(user.email, reset_token, user.name)
    
    return {"message": "Se o email existir, você receberá instruções para recuperação de senha"}

@router.post("/reset-password")
def reset_password(data: schemas.ResetPassword, db: Session = Depends(get_db)):
    """
    Reseta a senha do usuário usando o token recebido por email
    """
    # Verificar token
    user = crud_auth.verify_reset_token(db, data.email, data.reset_token)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token inválido ou expirado"
        )
    
    try:
        # Atualizar senha
        crud_auth.update_user_password(db, user.id, data.new_password)
        return {"message": "Senha atualizada com sucesso!"}
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

# ==============================================
# MUDANÇA DE SENHA (USUÁRIO LOGADO)
# ==============================================

@router.post("/change-password")
def change_password(
    data: schemas.ChangePassword,
    current_user_id: int = 1,  # TODO: Implementar dependência para pegar usuário do token
    db: Session = Depends(get_db)
):
    """
    Muda a senha do usuário logado
    """
    # Buscar usuário
    user = crud_auth.get_user_by_id(db, current_user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuário não encontrado"
        )
    
    # Verificar senha atual
    from ..auth_utils import verify_password
    if not verify_password(data.current_password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Senha atual incorreta"
        )
    
    try:
        # Atualizar senha
        crud_auth.update_user_password(db, user.id, data.new_password)
        return {"message": "Senha alterada com sucesso!"}
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


