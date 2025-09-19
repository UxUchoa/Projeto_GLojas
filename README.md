# Projeto GLojas

GLojas é um sistema de Ponto de Venda (PDV) completo, projetado para ser uma solução móvel e eficiente para gerenciamento de lojas. Ele inclui funcionalidades de frente de caixa, controle de inventário, gestão financeira e de relacionamento com o cliente (CRM).

## ✨ Funcionalidades

- **Autenticação**: Login seguro para acesso ao sistema.
- **Ponto de Venda (PDV)**: Realize vendas de forma rápida e intuitiva.
- **Gestão de Inventário**: Adicione, edite e controle o estoque de produtos.
- **Financeiro**: Acompanhe as despesas e visualize um resumo financeiro.
- **CRM**: Gerencie fornecedores e outras informações de relacionamento com clientes.
- **Pedidos**: Visualize o histórico e os detalhes de pedidos e vendas.

## 🚀 Tecnologias Utilizadas

### Backend

- [Python](https://www.python.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [SQLAlchemy](https://www.sqlalchemy.org/) para ORM
- [Uvicorn](https://www.uvicorn.org/) como servidor ASGI
- [SQLite](https://www.sqlite.org/index.html) como banco de dados

### Frontend

- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Redux Toolkit](https://redux-toolkit.js.org/) para gerenciamento de estado
- [React Navigation](https://reactnavigation.org/) para navegação

## 📋 Pré-requisitos

Antes de começar, você vai precisar ter instalado em sua máquina as seguintes ferramentas:
- [Node.js e npm](https://nodejs.org/en/)
- [Python](https://www.python.org/downloads/)
- [Git](https://git-scm.com) (opcional, para clonar o repositório)

## ⚙️ Como Executar

Siga os passos abaixo para executar o projeto localmente.

### 1. Backend

Primeiro, vamos configurar e executar o servidor do backend.

```bash
# 1. Navegue até a pasta do backend
cd backend

# 2. Crie um ambiente virtual
python -m venv venv

# 3. Ative o ambiente virtual
# No Windows:
venv\Scripts\activate
# No macOS/Linux:
source venv/bin/activate

# 4. Instale as dependências
pip install -r requirements.txt

# 5. Execute o servidor
python run_server.py
```

O servidor backend estará rodando em `http://127.0.0.1:8000`.

### 2. Frontend

Com o backend rodando, vamos iniciar o aplicativo móvel.

```bash
# 1. Volte para a raiz do projeto (se estiver na pasta backend)
cd ..

# 2. Instale as dependências do frontend
npm install

# 3. Inicie o aplicativo com Expo
npm start
# Ou use: expo start
```

Isso abrirá o Expo Dev Tools no seu navegador. Você pode então executar o aplicativo em:
- Um emulador Android/iOS.
- Seu próprio dispositivo físico usando o aplicativo Expo Go.

---
Feito com ❤️ por [Seu Nome](https://github.com/seunome)

