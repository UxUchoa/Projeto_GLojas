# 🔑 Fluxo Completo de Recuperação de Senha

## 📋 Visão Geral

Sistema completo de recuperação de senha com verificação OTP em português brasileiro.

---

## 🔄 Fluxo Completo

```
┌─────────────────────┐
│   LoginScreen       │
│  "Esqueceu Senha?"  │
└──────────┬──────────┘
           │
           ↓
┌─────────────────────┐
│ ForgotPasswordScreen│
│   Digite o email    │
└──────────┬──────────┘
           │
           │ Clica "Enviar Instruções"
           │ Backend envia código OTP por email
           ↓
┌─────────────────────┐
│ResetPasswordOTPScreen│
│  Verificar Código   │
│  Digite 6 dígitos   │
└──────────┬──────────┘
           │
           │ Código válido
           ↓
┌─────────────────────┐
│ NewPasswordScreen   │
│  Nova Senha         │
│  Confirmar Senha    │
└──────────┬──────────┘
           │
           │ Clica "Redefinir Senha"
           ↓
┌─────────────────────┐
│   LoginScreen       │
│  "Senha alterada!"  │
└─────────────────────┘
```

---

## 📱 Telas Implementadas

### 1️⃣ **ForgotPasswordScreen** (`src/screens/auth/ForgotPasswordScreen.tsx`)

**Função:** Solicitar recuperação de senha

**Campos:**
- ✅ Email

**Validações:**
- Email obrigatório
- Email válido (formato)

**Ação:**
- Envia código OTP de 6 dígitos por email
- Navega para `ResetPasswordOTPScreen`

**Backend:**
- Endpoint: `POST /auth/forgot-password`
- Body: `{ "email": "user@example.com" }`

---

### 2️⃣ **ResetPasswordOTPScreen** (`src/screens/auth/ResetPasswordOTPScreen.tsx`)

**Função:** Verificar código OTP recebido por email

**Campos:**
- ✅ 6 caixas de input para OTP

**Recursos:**
- Timer de 10 minutos (600 segundos)
- Botão "Reenviar" habilitado após expiração
- Auto-submit quando digitar os 6 dígitos

**Ação:**
- Ao completar 6 dígitos → Navega para `NewPasswordScreen`
- Passa `email` e `resetToken` (OTP) para próxima tela

**Visual:**
- 🔑 Ícone de chave
- Timer com cor dinâmica (verde > 60s, vermelho ≤ 60s)
- Link "Reenviar" desabilitado até expirar

---

### 3️⃣ **NewPasswordScreen** (`src/screens/auth/NewPasswordScreen.tsx`)

**Função:** Definir nova senha

**Campos:**
- ✅ Nova Senha
- ✅ Confirmar Nova Senha

**Validações:**
- Mínimo 8 caracteres
- Máximo 72 caracteres (limite do bcrypt)
- Deve conter letras
- Deve conter números
- Deve conter caractere especial
- Senhas devem coincidir

**Ação:**
- Envia `resetToken` (OTP) + nova senha para backend
- Backend valida OTP e altera senha
- Redireciona para `LoginScreen`

**Backend:**
- Endpoint: `POST /auth/reset-password`
- Body:
  ```json
  {
    "reset_token": "123456",
    "new_password": "NovaSenha@123"
  }
  ```

**Visual:**
- 🔒 Ícone de cadeado
- Helper text com requisitos de senha
- Feedback de erro em tempo real

---

## 🔐 Segurança

### Validações Frontend:
✅ Email válido  
✅ Senha forte (8-72 chars, letras, números, especial)  
✅ Confirmação de senha  
✅ Limite de 6 dígitos para OTP  

### Validações Backend:
✅ OTP válido e não expirado (10 minutos)  
✅ OTP usado apenas uma vez  
✅ Senha com hash bcrypt  
✅ Email existente no sistema  

### Mensagens de Segurança:
- ⚠️ Sempre mostra "Email enviado" mesmo se email não existir
- ⚠️ Protege contra enumeração de usuários
- ⚠️ OTP expira em 10 minutos

---

## 🎨 Interface (Totalmente em Português)

### ForgotPasswordScreen:
- Título: **"Esqueceu a Senha?"**
- Instrução: "Não se preocupe. Digite seu email abaixo..."
- Botão: **"Enviar Instruções"** / **"Enviando..."**
- Link: **"← Voltar ao Login"**

### ResetPasswordOTPScreen:
- Título: **"Verificar Código"**
- Instrução: "Digite o código que enviamos para [email]"
- Timer: **"Código expira em: 9:45"**
- Link: **"Não recebeu o código? Reenviar"**
- Botão: **"Continuar"** / **"Verificando..."**

### NewPasswordScreen:
- Título: **"Nova Senha"**
- Instrução: "Defina uma senha forte para proteger sua conta"
- Campo 1: **"Nova Senha"**
- Campo 2: **"Confirmar Nova Senha"**
- Helper: "8-72 caracteres, com números, letras e um caractere especial."
- Botão: **"Redefinir Senha"** / **"Redefinindo..."**

---

## 🧪 Como Testar

### 1. **Solicitar Recuperação**
```
1. Abrir app → Login
2. Clicar "Esqueceu sua senha?"
3. Digitar email: lucasismael03@gmail.com
4. Clicar "Enviar Instruções"
5. Ver alerta: "Código Enviado!"
```

### 2. **Verificar Código OTP**
```
1. Abrir email (ou ver console do backend em DEV_MODE)
2. Copiar código de 6 dígitos (ex: 923456)
3. Na tela de verificação, digitar código
4. Auto-navega para tela de nova senha
```

### 3. **Definir Nova Senha**
```
1. Digitar nova senha: NovaSenha@2024
2. Confirmar senha: NovaSenha@2024
3. Clicar "Redefinir Senha"
4. Ver alerta: "Senha Redefinida!"
5. Navega para Login
6. Fazer login com nova senha ✅
```

---

## 📊 Endpoints Backend Necessários

### ✅ Já Implementados:

1. **POST /auth/forgot-password**
   - Body: `{ "email": "user@example.com" }`
   - Ação: Gera OTP, salva no DB, envia email
   - Resposta: `{ "message": "Password reset email sent" }`

2. **POST /auth/reset-password**
   - Body: `{ "reset_token": "123456", "new_password": "NewPass@123" }`
   - Ação: Valida OTP, atualiza senha
   - Resposta: `{ "message": "Password reset successfully" }`

---

## 🔄 Fluxo de Dados

### Backend (`forgot-password`):
```python
1. Recebe email
2. Busca usuário no DB
3. Gera OTP de 6 dígitos aleatório
4. Salva OTP no DB com:
   - user_id
   - reset_token (OTP)
   - expires_at (agora + 10 minutos)
   - is_used = False
5. Envia email com OTP
6. Retorna sucesso
```

### Backend (`reset-password`):
```python
1. Recebe reset_token (OTP) + new_password
2. Busca OTP no DB
3. Valida:
   - OTP existe
   - OTP não expirou
   - OTP não foi usado (is_used = False)
4. Se válido:
   - Faz hash da nova senha (bcrypt)
   - Atualiza senha do usuário
   - Marca OTP como usado (is_used = True)
5. Retorna sucesso
```

---

## 🎯 Diferença entre OTPs

### 📧 **OTP de Verificação de Email** (VerifyOTPScreen):
- **Propósito:** Confirmar que o email pertence ao usuário
- **Tabela:** `email_verifications`
- **Validade:** 10 minutos
- **Após sucesso:** Marca `user.is_verified = True`

### 🔑 **OTP de Reset de Senha** (ResetPasswordOTPScreen):
- **Propósito:** Autorizar mudança de senha
- **Tabela:** `password_resets`
- **Validade:** 10 minutos (600 segundos)
- **Após sucesso:** Altera `user.hashed_password`

---

## 📝 Arquivos Criados/Modificados

### ✅ Novos Arquivos:
- `src/screens/auth/ResetPasswordOTPScreen.tsx` - Tela de verificação OTP
- `src/screens/auth/NewPasswordScreen.tsx` - Tela de nova senha
- `FLUXO_RECUPERACAO_SENHA.md` - Este documento

### ✅ Arquivos Modificados:
- `src/screens/auth/ForgotPasswordScreen.tsx` - Navega para OTP
- `src/navigation/AuthNavigator.tsx` - Adicionadas 2 telas
- `src/navigation/AuthNavigator.tsx` - AuthStackParamList atualizado

---

## ✨ Recursos Visuais

### Ícones por Tela:
- 🔐 ForgotPasswordScreen (cadeado)
- 🔑 ResetPasswordOTPScreen (chave)
- 🔒 NewPasswordScreen (cadeado seguro)

### Cores Dinâmicas:
- Timer verde: > 60 segundos
- Timer vermelho: ≤ 60 segundos
- Botões com shadow e animação
- Inputs com borda colorida ao focar

---

## 🎉 Pronto para Uso!

Todas as telas estão:
- ✅ Totalmente em português
- ✅ Com validações completas
- ✅ Design moderno (tema claro/escuro)
- ✅ Auto-submit quando completar OTP
- ✅ Timer de expiração
- ✅ Feedback visual em tempo real
- ✅ Integradas ao sistema de autenticação

**Teste agora e recupere sua senha com segurança!** 🚀




