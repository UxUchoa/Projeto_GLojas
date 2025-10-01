# 🧪 Guia de Testes - Sistema de Autenticação

Este guia mostra como testar todos os endpoints de autenticação.

## 📋 Pré-requisitos

1. **Instale as dependências** (se ainda não instalou):
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Inicie o servidor**:
   ```bash
   python run_server.py
   ```

3. **Acesse a documentação interativa**:
   - Abra no navegador: http://127.0.0.1:8000/docs
   - Você verá todos os endpoints disponíveis

## 🔐 Fluxo Completo de Teste

### 1. Registro de Novo Usuário

**Endpoint:** `POST /auth/register`

**Corpo da requisição:**
```json
{
  "name": "João Silva",
  "email": "joao@exemplo.com",
  "password": "Senha@123"
}
```

**Resposta esperada:** Status 201 (Created)
```json
{
  "id": 1,
  "name": "João Silva",
  "email": "joao@exemplo.com",
  "role": "vendedor",
  "is_active": true,
  "is_verified": false,
  "created_at": "2025-01-11T10:00:00"
}
```

**No console do servidor**, você verá o email com o código OTP:
```
📧 EMAIL (DEV MODE - NÃO ENVIADO)
============================================================
Para: joao@exemplo.com
Assunto: Verifique seu email - GLojas
------------------------------------------------------------
[Código OTP de 6 dígitos aqui]
============================================================
```

**Copie o código OTP** para usar no próximo passo!

---

### 2. Verificar Email (OTP)

**Endpoint:** `POST /auth/verify-email`

**Corpo da requisição:**
```json
{
  "email": "joao@exemplo.com",
  "otp_code": "123456"
}
```
*(Substitua "123456" pelo código que apareceu no console)*

**Resposta esperada:** Status 200
```json
{
  "message": "Email verificado com sucesso!"
}
```

---

### 3. Login

**Endpoint:** `POST /auth/login`

**Corpo da requisição:**
```json
{
  "email": "joao@exemplo.com",
  "password": "Senha@123"
}
```

**Resposta esperada:** Status 200
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "role": "vendedor",
    "is_active": true,
    "is_verified": true,
    "created_at": "2025-01-11T10:00:00"
  }
}
```

**Guarde o `access_token`** para usar em rotas protegidas!

---

### 4. Reenviar OTP (se expirou)

**Endpoint:** `POST /auth/resend-otp`

**Corpo da requisição:**
```json
{
  "email": "joao@exemplo.com"
}
```

**Resposta esperada:** Status 200
```json
{
  "message": "Código OTP reenviado com sucesso!"
}
```

Um novo código aparecerá no console.

---

### 5. Esqueci Minha Senha

**Endpoint:** `POST /auth/forgot-password`

**Corpo da requisição:**
```json
{
  "email": "joao@exemplo.com"
}
```

**Resposta esperada:** Status 200
```json
{
  "message": "Se o email existir, você receberá instruções para recuperação de senha"
}
```

**No console**, você verá o email com o token de reset:
```
📧 EMAIL (DEV MODE - NÃO ENVIADO)
============================================================
Para: joao@exemplo.com
Assunto: Recuperação de Senha - GLojas
------------------------------------------------------------
[Token único aqui]
============================================================
```

**Copie o token** para usar no próximo passo!

---

### 6. Resetar Senha

**Endpoint:** `POST /auth/reset-password`

**Corpo da requisição:**
```json
{
  "email": "joao@exemplo.com",
  "reset_token": "o-token-que-voce-copiou-do-email",
  "new_password": "NovaSenha@456"
}
```

**Resposta esperada:** Status 200
```json
{
  "message": "Senha atualizada com sucesso!"
}
```

---

### 7. Mudar Senha (Usuário Logado)

**Endpoint:** `POST /auth/change-password`

**Corpo da requisição:**
```json
{
  "current_password": "NovaSenha@456",
  "new_password": "OutraSenha@789"
}
```

**Resposta esperada:** Status 200
```json
{
  "message": "Senha alterada com sucesso!"
}
```

---

## ✅ Validações Implementadas

### Validação de Senha
A senha deve ter:
- ✅ Mínimo 8 caracteres
- ✅ Pelo menos uma letra
- ✅ Pelo menos um número
- ✅ Pelo menos um caractere especial (@, #, $, %, etc.)

**Exemplo de senha válida:** `Senha@123`
**Exemplo de senha inválida:** `senha123` (falta caractere especial e maiúscula)

### Segurança
- ✅ Senhas são criptografadas com bcrypt
- ✅ Tokens JWT expiram em 30 minutos
- ✅ OTP expira em 10 minutos
- ✅ Token de reset expira em 1 hora
- ✅ OTP e tokens são invalidados após uso
- ✅ Email não verificado impede o login

---

## 🐛 Testes de Erro

### Tentar registrar email duplicado:
**Resultado:** Status 400 - "Email já cadastrado"

### Tentar login com senha errada:
**Resultado:** Status 401 - "Email ou senha incorretos"

### Tentar login sem verificar email:
**Resultado:** Status 403 - "Email não verificado..."

### Usar OTP expirado ou inválido:
**Resultado:** Status 400 - "Código OTP inválido ou expirado"

### Usar token de reset inválido:
**Resultado:** Status 400 - "Token inválido ou expirado"

---

## 📊 Endpoints Disponíveis

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/auth/register` | Registra novo usuário |
| POST | `/auth/verify-email` | Verifica email com OTP |
| POST | `/auth/resend-otp` | Reenvia código OTP |
| POST | `/auth/login` | Faz login e retorna JWT |
| POST | `/auth/forgot-password` | Solicita reset de senha |
| POST | `/auth/reset-password` | Reseta senha com token |
| POST | `/auth/change-password` | Muda senha (usuário logado) |

---

## 🎯 Próximos Passos

Após testar todos os endpoints com sucesso, você pode:

1. **Configurar email real** (veja `EMAIL_SETUP.md`)
2. **Começar a implementar o frontend**
3. **Adicionar autenticação JWT** nas rotas protegidas
4. **Implementar refresh tokens** (para sessões mais longas)

Tudo funcionando? Ótimo! O backend está completo! 🎉


