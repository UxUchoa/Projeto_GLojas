# 🏪 GLojas — Multi-store POS system

<div align="center">

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)

**A complete point-of-sale (POS) and inventory system built as a multi-store marketplace**

[🇧🇷 Leia em português](#-português)

</div>

---

## 📖 About

**GLojas** is a mobile **POS** and **inventory management** app where each seller runs their own store with fully isolated inventory, suppliers, expenses and sales.

- Independent management of multiple stores on one platform
- Per-seller inventory control
- Full authentication with e-mail verification
- POS with automatic change calculation
- Per-store finances and reports
- Modern, responsive mobile UI

## ✨ Features

- **Authentication:** sign-up with strong-password validation, 6-digit OTP e-mail verification, JWT login, password reset by e-mail and mandatory auth on protected routes.
- **Point of sale:** fast sales screen, automatic change, multiple payment methods (cash, card, PIX), full sales history and receipts.
- **Inventory:** products with images, variations (color, size, model), real-time stock, low-stock alerts and categories.
- **Suppliers (CRM):** supplier records with purchase history, contact and address.
- **Finances:** expenses, sales and profit reports, a metrics dashboard and best-selling products.
- **Design system:** light theme "Sonho Pastel" 🌸 and dark theme "Céu Estrelado Kawaii" 🌙, reusable components and responsive UI.
- **Multi-store:** every seller has their own products, suppliers, expenses and sales, fully isolated by user.

## 🛠️ Tech

**Mobile:** React Native, Expo, TypeScript, Redux Toolkit, React Navigation, Expo Image Picker and Expo Secure Store.
**API:** FastAPI, SQLAlchemy, SQLite, Pydantic, Passlib + bcrypt, python-jose (JWT) and SMTP via Brevo.

## 🚀 Getting started

Requirements: Node.js 14+, Python 3.8+, Expo CLI and Git.

```bash
git clone https://github.com/UxUchoa/Projeto_GLojas.git
cd Projeto_GLojas

# Backend (FastAPI) — http://localhost:8000
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1        # Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
python create_database.py
python run_server.py

# Mobile app (in another terminal, from the project root)
npm install
npx expo start
```

**E-mail (optional):** for real verification e-mails, create a free [Brevo](https://www.brevo.com/) account and set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` and `DEV_MODE=False` in `backend/.env`. In dev mode the OTP code is printed in the backend console.

## 📱 Using it

1. **Sign up** (name, e-mail, strong 8–72 character password), **verify** with the 6-digit code and **log in**.
2. **Add a product** in **Inventory → +**: name, description, price, cost, SKU, category, stock and an optional image.
3. **Make a sale** in **POS**: pick products and quantities, choose the payment method, enter the cash received and the app calculates the change.
4. **Suppliers → +** to register suppliers; **Finances** for sales, expenses, profit, best sellers and charts.

## 📁 Structure

```text
backend/app/routers/   auth, products, sales, suppliers, expenses
backend/app/           crud, SQLAlchemy models, Pydantic schemas, DB config, JWT and e-mail services
src/screens/           auth, pos, inventory, crm, financial, settings
src/store/             Redux slices
src/navigation/        App, Auth and Main navigators
src/context/           light/dark theme
```

## 🔒 Security

bcrypt password hashing, 7-day JWTs stored in SecureStore, mandatory e-mail verification and single-use reset tokens. Every query is filtered by `user_id` with ownership checks (unauthorized access returns 404), validation on both ends, rate limiting and SQL injection protection through the ORM.

Data model: a **User** has many **Products** (each with **Variations**), **Suppliers**, **Expenses** and **Sales** (each with **SaleItems**), all isolated per user.

## 🧪 Testing store isolation

Create user A, add a product, log out, create user B and check that B sees none of A's products, stock or sales.

## 🐛 Troubleshooting

- **401 Unauthorized:** invalid or expired JWT; log out and in again.
- **403 Forbidden:** e-mail not verified; enter the OTP code.
- **Products missing:** they belong to another user.
- **Backend unreachable:** start it with `python run_server.py` in `backend/` with the venv active.

More docs: [e-mail setup](backend/EMAIL_SETUP.md), [backend testing guide](backend/TESTING_GUIDE.md), [Brevo SMTP](backend/BREVO_SETUP_GUIDE.md) and [multi-store](backend/MULTI_STORE_SETUP.md).

## 🗺️ Roadmap

Interactive dashboard charts, PDF/Excel export, push notifications, offline mode with sync, thermal printers, public API, web app, multiple languages, a public marketplace and subscription plans.

## 📄 License

MIT · Developed by **Lucas Uchôa**

---

## 🇧🇷 Português

# 🏪 GLojas - Sistema Multi-Loja com PDV

<div align="center">

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)

**Sistema completo de PDV (Ponto de Venda) com marketplace multi-loja**

[Características](#-características) •
[Tecnologias](#-tecnologias) •
[Instalação](#-instalação) •
[Como Usar](#-como-usar) •
[Estrutura](#-estrutura-do-projeto)

</div>

---

## 📖 Sobre o Projeto

**GLojas** é um sistema completo de **PDV (Ponto de Venda)** e **gestão de estoque** desenvolvido para funcionar como um **marketplace multi-loja**. Cada vendedor possui seu próprio estoque, fornecedores, despesas e vendas totalmente isolados.

### 🎯 Problema que Resolve

- ✅ Gestão independente de múltiplas lojas em uma única plataforma
- ✅ Controle de estoque individualizado por vendedor
- ✅ Sistema completo de autenticação com verificação de email
- ✅ PDV com cálculo automático de troco
- ✅ Gestão financeira e relatórios por loja
- ✅ Interface mobile moderna e responsiva

---

## ✨ Características

### 🔐 Autenticação Completa
- Registro de usuários com validação de senha forte
- Verificação de email com código OTP (6 dígitos)
- Login com JWT (JSON Web Tokens)
- Reset de senha por email
- Autenticação obrigatória em todas as rotas protegidas

### 🛒 Ponto de Venda (PDV)
- Interface intuitiva para vendas rápidas
- Cálculo automático de troco
- Múltiplos métodos de pagamento (Dinheiro, Cartão, PIX)
- Histórico completo de vendas
- Emissão de recibos

### 📦 Gestão de Estoque
- Cadastro de produtos com imagens
- Variações de produtos (cor, tamanho, modelo)
- Controle de estoque em tempo real
- Alertas de estoque baixo
- Categorização de produtos

### 👥 Gestão de Fornecedores (CRM)
- Cadastro completo de fornecedores
- Histórico de compras por fornecedor
- Informações de contato e endereço

### 💰 Gestão Financeira
- Registro de despesas
- Relatórios de vendas e lucros
- Dashboard com métricas financeiras
- Análise de produtos mais vendidos

### 🎨 Design System
- Temas claro e escuro
- Paletas de cores personalizadas:
  - **Light:** "Sonho Pastel" 🌸
  - **Dark:** "Céu Estrelado Kawaii" 🌙
- Componentes reutilizáveis
- Interface responsiva

### 🏪 Multi-Loja (Marketplace)
- **Isolamento total de dados por usuário**
- Cada vendedor tem seu próprio:
  - Estoque de produtos
  - Lista de fornecedores
  - Registro de despesas
  - Histórico de vendas

---

## 🛠️ Tecnologias

### Frontend (Mobile)
- **React Native** - Framework mobile
- **Expo** - Toolchain e desenvolvimento
- **TypeScript** - Tipagem estática
- **Redux Toolkit** - Gerenciamento de estado
- **React Navigation** - Navegação entre telas
- **Expo Image Picker** - Seleção de imagens
- **Expo Secure Store** - Armazenamento seguro

### Backend (API)
- **FastAPI** - Framework web Python
- **SQLAlchemy** - ORM para banco de dados
- **SQLite** - Banco de dados
- **Pydantic** - Validação de dados
- **Passlib + Bcrypt** - Hash de senhas
- **Python-Jose** - JWT tokens
- **SMTP (Brevo)** - Envio de emails

---

## 🚀 Instalação

### Pré-requisitos

- **Node.js** (v14 ou superior)
- **Python** (v3.8 ou superior)
- **Expo CLI** instalado globalmente
- **Git**

### 1️⃣ Clone o Repositório

```bash
git clone https://github.com/UxUchoa/Projeto_GLojas.git
cd Projeto_GLojas
```

### 2️⃣ Backend (FastAPI)

```bash
# Entre na pasta do backend
cd backend

# Crie um ambiente virtual Python
python -m venv venv

# Ative o ambiente virtual
# Windows:
.\venv\Scripts\Activate.ps1

# Linux/Mac:
source venv/bin/activate

# Instale as dependências
pip install -r requirements.txt

# Crie o banco de dados
python create_database.py

# Inicie o servidor
python run_server.py
```

O servidor estará rodando em: `http://localhost:8000`

### 3️⃣ Frontend (React Native)

```bash
# Volte para a raiz do projeto
cd ..

# Instale as dependências
npm install

# Inicie o Expo
npx expo start
```

### 4️⃣ Configurar Email (Opcional)

Para envio real de emails de verificação:

1. Crie uma conta gratuita no [Brevo](https://www.brevo.com/)
2. Configure as variáveis de ambiente em `backend/.env`:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=seu_email@gmail.com
SMTP_PASSWORD=sua_senha_brevo
SMTP_FROM_EMAIL=noreply@glojas.com
SMTP_FROM_NAME=GLojas
DEV_MODE=False
```

---

## 📱 Como Usar

### Primeiro Acesso

1. **Registre-se:**
   - Abra o app e clique em "Create Account"
   - Preencha: Nome, Email, Senha (8-72 caracteres, forte)
   - Confirme a senha

2. **Verifique o Email:**
   - Receba código OTP (6 dígitos) no email
   - Ou veja no console do backend (modo DEV)
   - Digite o código na tela de verificação

3. **Faça Login:**
   - Email e senha cadastrados
   - Acesso automático ao sistema

### Cadastrar Produto

1. Vá para aba **"Estoque"**
2. Clique no botão **"+"**
3. Preencha:
   - Nome do produto
   - Descrição
   - Preço de venda
   - Custo
   - SKU (código único)
   - Categoria
   - Quantidade em estoque
   - Selecione uma imagem (opcional)
4. Clique em **"Salvar"**

### Fazer uma Venda

1. Vá para aba **"POS"** (Ponto de Venda)
2. Selecione produtos da lista
3. Defina quantidade
4. Escolha método de pagamento
5. Digite valor recebido (se dinheiro)
6. Sistema calcula troco automaticamente
7. Finalize a venda

### Gerenciar Fornecedores

1. Vá para aba **"Fornecedores"**
2. Clique no botão **"+"**
3. Cadastre informações do fornecedor
4. Salve

### Ver Relatórios

1. Vá para aba **"Financeiro"**
2. Visualize:
   - Total de vendas
   - Despesas
   - Lucro
   - Produtos mais vendidos
   - Gráficos de desempenho

---

## 📁 Estrutura do Projeto

```
Projeto_GLojas/
│
├── backend/                    # Backend FastAPI
│   ├── app/
│   │   ├── routers/           # Rotas da API
│   │   │   ├── auth.py        # Autenticação
│   │   │   ├── products.py    # Produtos
│   │   │   ├── sales.py       # Vendas
│   │   │   ├── suppliers.py   # Fornecedores
│   │   │   └── expenses.py    # Despesas
│   │   ├── crud/              # Operações CRUD
│   │   ├── models.py          # Modelos SQLAlchemy
│   │   ├── schemas.py         # Schemas Pydantic
│   │   ├── database.py        # Configuração DB
│   │   ├── auth_utils.py      # Utils de autenticação
│   │   ├── email_service.py   # Serviço de email
│   │   ├── dependencies.py    # Dependências JWT
│   │   └── main.py            # App principal
│   ├── requirements.txt       # Dependências Python
│   ├── glojass.db            # Banco SQLite
│   └── create_database.py    # Script criar DB
│
├── src/                       # Frontend React Native
│   ├── components/            # Componentes reutilizáveis
│   │   ├── CustomInput.tsx
│   │   ├── PasswordInput.tsx
│   │   ├── OTPInput.tsx
│   │   ├── EmptyState.tsx
│   │   └── LoadingOverlay.tsx
│   ├── screens/               # Telas do app
│   │   ├── auth/             # Autenticação
│   │   ├── pos/              # Ponto de venda
│   │   ├── inventory/        # Estoque
│   │   ├── crm/              # Fornecedores
│   │   ├── financial/        # Financeiro
│   │   └── settings/         # Configurações
│   ├── navigation/            # Navegação
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── MainNavigator.tsx
│   ├── store/                 # Redux Store
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── productSlice.ts
│   │   │   ├── saleSlice.ts
│   │   │   └── ...
│   │   └── index.ts
│   ├── context/               # Context API
│   │   └── ThemeContext.tsx  # Tema claro/escuro
│   ├── utils/                 # Utilitários
│   │   ├── api.ts            # Chamadas API
│   │   ├── formatters.ts     # Formatação
│   │   └── feedback.ts       # Feedback UI
│   └── types/                 # TypeScript types
│       └── index.ts
│
├── package.json               # Dependências Node
├── tsconfig.json             # Config TypeScript
└── README.md                 # Este arquivo
```

---

## 🔒 Segurança

### Autenticação e Autorização
- ✅ Senhas com hash bcrypt (72 bytes)
- ✅ JWT com expiração (7 dias)
- ✅ Tokens armazenados de forma segura (SecureStore)
- ✅ Verificação de email obrigatória
- ✅ Reset de senha com token único

### Isolamento de Dados
- ✅ Cada usuário vê apenas seus próprios dados
- ✅ Validação de ownership em todas as operações
- ✅ Queries filtradas por `user_id`
- ✅ Tentativas de acesso não autorizado retornam 404

### Validações
- ✅ Validação de dados no frontend e backend
- ✅ Sanitização de inputs
- ✅ Limite de taxa de requisições (rate limiting)
- ✅ Proteção contra SQL Injection (SQLAlchemy ORM)

---

## 📊 Modelo de Dados

### Principais Entidades

```
User (Usuário)
├── Products (Produtos)
│   └── ProductVariations (Variações)
├── Suppliers (Fornecedores)
├── Expenses (Despesas)
└── Sales (Vendas)
    └── SaleItems (Itens da Venda)
```

### Relacionamentos

- **1 Usuário → N Produtos** (isolado)
- **1 Usuário → N Fornecedores** (isolado)
- **1 Usuário → N Despesas** (isolado)
- **1 Usuário → N Vendas** (isolado)
- **1 Venda → N Itens**
- **1 Produto → N Variações**

---

## 🧪 Testes

### Testar Isolamento Multi-Loja

1. **Crie Usuário A:**
   ```
   Email: vendedor1@gmail.com
   Senha: Teste@123
   ```

2. **Adicione produtos como Usuário A:**
   - Produto: "Camiseta Azul" (10 unidades)

3. **Faça logout e crie Usuário B:**
   ```
   Email: vendedor2@gmail.com
   Senha: Teste@456
   ```

4. **Verifique:**
   - ✅ Usuário B não vê produtos do Usuário A
   - ✅ Estoques são totalmente independentes
   - ✅ Vendas não interferem entre usuários

---

## 🎨 Temas Disponíveis

### 🌸 Light Mode - "Sonho Pastel"
- Cores suaves e alegres
- Ideal para uso diurno

### 🌙 Dark Mode - "Céu Estrelado Kawaii"
- Cores escuras com toques vibrantes
- Ideal para uso noturno

**Troca de tema:** Vá em Configurações → Tema

---

## 🐛 Solução de Problemas

### Erro 401 Unauthorized
**Problema:** Token JWT inválido ou expirado  
**Solução:** Faça logout e login novamente

### Erro 403 Forbidden
**Problema:** Email não verificado  
**Solução:** Verifique seu email com o código OTP

### Produtos não aparecem
**Problema:** Produtos criados por outro usuário  
**Solução:** Crie produtos com o usuário atual logado

### Backend não conecta
**Problema:** Servidor não está rodando  
**Solução:**
```bash
cd backend
.\venv\Scripts\Activate.ps1
python run_server.py
```

---

## 📚 Documentação Adicional

- [Setup de Email](backend/EMAIL_SETUP.md)
- [Guia de Testes Backend](backend/TESTING_GUIDE.md)
- [Setup Brevo SMTP](backend/BREVO_SETUP_GUIDE.md)
- [Sistema Multi-Loja](backend/MULTI_STORE_SETUP.md)

---

## 🗺️ Roadmap

- [ ] Dashboard com gráficos interativos
- [ ] Exportação de relatórios (PDF/Excel)
- [ ] Notificações push
- [ ] Modo offline com sincronização
- [ ] Integração com impressoras térmicas
- [ ] API pública para integrações
- [ ] App Web (React)
- [ ] Suporte a múltiplos idiomas
- [ ] Marketplace público (vendas entre lojas)
- [ ] Sistema de assinaturas/planos

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Siga os passos:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 👨‍💻 Autor

Desenvolvido com ❤️ por **Lucas Ismael**

---

## 🙏 Agradecimentos

- [FastAPI](https://fastapi.tiangolo.com/) - Framework web incrível
- [React Native](https://reactnative.dev/) - Para apps mobile nativos
- [Expo](https://expo.dev/) - Facilitando o desenvolvimento mobile
- [Brevo](https://www.brevo.com/) - Serviço de email gratuito
- Comunidade open source 🌟

---

<div align="center">

**Se este projeto te ajudou, considere dar uma ⭐!**

[⬆️ Voltar ao topo](#-glojas---sistema-multi-loja-com-pdv)

</div>
