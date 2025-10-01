"""
Utilidades para autenticação e segurança
"""
import secrets
import string
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
from typing import Optional

# Configuração de criptografia de senha
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Configuração JWT
SECRET_KEY = "your-secret-key-change-this-in-production"  # MUDE ISSO EM PRODUÇÃO!
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifica se a senha corresponde ao hash
    Nota: Trunca a senha para 72 bytes para consistência com o hash
    """
    # Trunca senha para 72 bytes (limite do bcrypt)
    password_bytes = plain_password.encode('utf-8')[:72]
    password_truncated = password_bytes.decode('utf-8', errors='ignore')
    return pwd_context.verify(password_truncated, hashed_password)

def get_password_hash(password: str) -> str:
    """
    Gera hash da senha
    Nota: bcrypt tem limite de 72 bytes, então truncamos se necessário
    """
    # Trunca senha para 72 bytes (limite do bcrypt)
    password_bytes = password.encode('utf-8')[:72]
    password_truncated = password_bytes.decode('utf-8', errors='ignore')
    return pwd_context.hash(password_truncated)

def generate_otp(length: int = 6) -> str:
    """
    Gera um código OTP numérico
    Args:
        length: Tamanho do código (padrão 6 dígitos)
    Returns:
        String com o código OTP
    """
    digits = string.digits
    otp = ''.join(secrets.choice(digits) for _ in range(length))
    return otp

def generate_reset_token() -> str:
    """
    Gera um token seguro para reset de senha
    Returns:
        Token único de 32 caracteres
    """
    return secrets.token_urlsafe(32)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """
    Cria um token JWT
    Args:
        data: Dados a serem codificados no token
        expires_delta: Tempo de expiração customizado
    Returns:
        Token JWT codificado
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    """
    Verifica e decodifica um token JWT
    Args:
        token: Token JWT para verificar
    Returns:
        Payload do token se válido, None se inválido
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

def validate_password_strength(password: str) -> tuple[bool, str]:
    """
    Valida a força de uma senha
    Regras: 8-72 caracteres, letras, números e um caractere especial
    Args:
        password: Senha a ser validada
    Returns:
        Tupla (is_valid, error_message)
    """
    if len(password) < 8:
        return False, "A senha deve ter pelo menos 8 caracteres"
    
    if len(password) > 72:
        return False, "A senha não pode ter mais de 72 caracteres"
    
    has_letter = any(c.isalpha() for c in password)
    has_digit = any(c.isdigit() for c in password)
    has_special = any(c in string.punctuation for c in password)
    
    if not has_letter:
        return False, "A senha deve conter pelo menos uma letra"
    
    if not has_digit:
        return False, "A senha deve conter pelo menos um número"
    
    if not has_special:
        return False, "A senha deve conter pelo menos um caractere especial"
    
    return True, ""

