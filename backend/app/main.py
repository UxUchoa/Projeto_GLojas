from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from . import models
from .database import engine
from .routers import products, suppliers, sales, expenses, auth

# Cria as tabelas no banco de dados
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Configuração do CORS - permitindo qualquer origem para desenvolvimento
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Em produção, especifique as origens exatas
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclui os roteadores
app.include_router(auth.router)  # Autenticação primeiro
app.include_router(products.router)
app.include_router(suppliers.router)
app.include_router(sales.router)
app.include_router(expenses.router)

@app.get("/")
def read_root():
    return {"message": "Bem-vindo à API do G-Lojas"}
