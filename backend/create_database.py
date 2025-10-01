"""
Script para criar/recriar o banco de dados com todas as tabelas
"""
from app.database import engine, Base
from app import models

print("🔧 Criando banco de dados...")

# Remove todas as tabelas existentes e cria novas
Base.metadata.drop_all(bind=engine)
print("✅ Tabelas antigas removidas")

# Cria todas as tabelas
Base.metadata.create_all(bind=engine)
print("✅ Tabelas novas criadas:")

# Lista as tabelas criadas
from sqlalchemy import inspect
inspector = inspect(engine)
tables = inspector.get_table_names()

for table in tables:
    print(f"   - {table}")
    columns = inspector.get_columns(table)
    for col in columns:
        print(f"      • {col['name']} ({col['type']})")

print("\n✅ Banco de dados criado com sucesso!")


