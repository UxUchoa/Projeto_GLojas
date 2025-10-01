# 🏪 Sistema Multi-Loja - Estoque Separado por Usuário

## ✅ Mudanças Implementadas

O sistema foi transformado de **estoque compartilhado** para **estoque separado por usuário** (marketplace/multi-loja).

---

## 📊 Alterações no Banco de Dados

### Tabelas Modificadas:

1. **`products`**
   - ✅ Adicionado: `user_id` (INTEGER, ForeignKey → users.id)
   - ✅ Removido: `unique=True` do campo `sku` (agora cada usuário pode ter SKUs próprios)

2. **`suppliers`**
   - ✅ Adicionado: `user_id` (INTEGER, ForeignKey → users.id)

3. **`expenses`**
   - ✅ Adicionado: `user_id` (INTEGER, ForeignKey → users.id)

4. **`sales`**
   - ✅ Já tinha `seller_id`, agora usado para filtrar vendas por usuário

---

## 🔐 Sistema de Autenticação JWT

### Novo Arquivo: `backend/app/dependencies.py`

Contém funções de dependência para autenticação:

```python
def get_current_user(credentials, db) -> User:
    """Extrai e valida o token JWT, retorna o usuário autenticado"""

def get_current_active_user(current_user) -> User:
    """Verifica se o usuário está ativo e verificado"""
```

### Como Funciona:

1. Frontend faz login → Recebe `access_token`
2. Frontend salva token no `SecureStore`
3. Todas as requisições incluem: `Authorization: Bearer {token}`
4. Backend valida token e extrai `user_id`
5. Operações CRUD filtram dados por `user_id`

---

## 🛠️ Alterações no CRUD

### Antes (Estoque Compartilhado):
```python
def get_products(db: Session):
    return db.query(Product).all()  # Todos os produtos
```

### Depois (Estoque Separado):
```python
def get_products(db: Session, user_id: int):
    return db.query(Product).filter(
        Product.user_id == user_id  # Apenas produtos do usuário
    ).all()
```

### Arquivos Modificados:

- ✅ `backend/app/crud/products.py`
- ✅ `backend/app/crud/suppliers.py`
- ✅ `backend/app/crud/expenses.py`
- ✅ `backend/app/crud/sales.py`

---

## 🚀 Alterações nos Routers

### Antes:
```python
@router.get("/")
def read_products(db: Session = Depends(get_db)):
    products = crud_products.get_products(db)
    return products
```

### Depois:
```python
@router.get("/")
def read_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    products = crud_products.get_products(db, user_id=current_user.id)
    return products
```

### Arquivos Modificados:

- ✅ `backend/app/routers/products.py`
- ✅ `backend/app/routers/suppliers.py`
- ✅ `backend/app/routers/expenses.py`
- ✅ `backend/app/routers/sales.py`

---

## 📱 Alterações no Frontend

### Arquivo: `src/utils/api.ts`

#### Antes:
```typescript
const defaultOptions: RequestInit = {
  headers: {
    'Content-Type': 'application/json',
  },
};
```

#### Depois:
```typescript
const token = await getAuthToken();  // Busca token do SecureStore

const defaultOptions: RequestInit = {
  headers: {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),  // Inclui token JWT
  },
};
```

### Fluxo de Autenticação:

1. Usuário faz login na tela `LoginScreen`
2. Redux action `login()` salva token e user no `SecureStore`
3. `AppNavigator` detecta `isAuthenticated = true`
4. Navega automaticamente para tela "Main"
5. Todas as requisições incluem token JWT automaticamente

---

## 🗄️ Banco de Dados Recriado

O banco foi **totalmente recriado** com o script:

```bash
cd backend
.\venv\Scripts\Activate.ps1
python create_database.py
```

### ⚠️ Importante:
- **Todos os dados anteriores foram apagados**
- **Você precisará registrar um novo usuário**
- Cada usuário terá seu próprio estoque independente

---

## 🧪 Como Testar

### 1. Reinicie o servidor backend:
```bash
cd backend
.\venv\Scripts\Activate.ps1
python run_server.py
```

### 2. No app mobile:

#### a) Registre Usuário A:
- Email: `usuario1@gmail.com`
- Senha: `Test@123`
- Verifique email com OTP
- Faça login

#### b) Adicione produtos como Usuário A:
- Produto 1: Camiseta Azul (10 unidades)
- Produto 2: Calça Jeans (5 unidades)

#### c) Faça logout e registre Usuário B:
- Email: `usuario2@gmail.com`
- Senha: `Test@456`
- Verifique email com OTP
- Faça login

#### d) Adicione produtos como Usuário B:
- Produto 1: Tênis Nike (3 unidades)
- Produto 2: Boné Adidas (8 unidades)

#### e) Verifique o isolamento:
- ✅ Usuário A vê apenas: Camiseta Azul, Calça Jeans
- ✅ Usuário B vê apenas: Tênis Nike, Boné Adidas
- ✅ Os estoques não interferem um no outro

---

## 🔒 Segurança Implementada

### Verificações de Ownership:

1. **Ao criar:** Produto é automaticamente associado ao `user_id` autenticado
2. **Ao listar:** Retorna apenas dados do `user_id` autenticado
3. **Ao editar:** Verifica se o produto pertence ao `user_id`
4. **Ao deletar:** Verifica se o produto pertence ao `user_id`

### Exemplo de Tentativa de Acesso Não Autorizado:

```
Usuário A tenta acessar produto do Usuário B:
GET /products/123 (pertence ao Usuário B)

Resposta: 404 Not Found
Motivo: O produto existe, mas não pertence ao usuário autenticado
```

---

## 📝 Logs e Debug

### Backend mostra:
```
INFO:     127.0.0.1:60935 - "GET /products/ HTTP/1.1" 200 OK
```

### Frontend mostra:
```
🌐 Fazendo requisição para: http://10.0.2.2:8000/products/
🔐 Token JWT incluído na requisição
✅ Resposta recebida de: http://10.0.2.2:8000/products/ [...]
```

---

## 🎯 Próximos Passos (Opcionais)

1. **Perfil de Loja:** Adicionar nome/logo para cada loja
2. **Dashboard Personalizado:** Métricas por loja
3. **Planos/Assinaturas:** Limitar produtos por plano
4. **Marketplace Público:** Permitir usuários comprarem de outras lojas
5. **Multi-tenancy Completo:** Subdomínios personalizados

---

## ❓ Solução de Problemas

### Erro 401 Unauthorized:
- **Causa:** Token JWT inválido ou expirado
- **Solução:** Faça logout e login novamente

### Erro 403 Forbidden:
- **Causa:** Email não verificado
- **Solução:** Verifique o email com o código OTP

### Erro 404 Not Found ao buscar produto:
- **Causa:** Produto não pertence ao usuário autenticado
- **Solução:** Verifique se está logado com o usuário correto

### Produtos não aparecem:
- **Causa:** Produtos foram criados por outro usuário
- **Solução:** Crie novos produtos com o usuário atual

---

## 🎉 Conclusão

Seu sistema agora é um **marketplace multi-loja completo**!

Cada usuário tem:
- ✅ Seu próprio estoque de produtos
- ✅ Seus próprios fornecedores
- ✅ Suas próprias despesas
- ✅ Suas próprias vendas
- ✅ Total isolamento de dados

**Tudo pronto para crescer e escalar!** 🚀


