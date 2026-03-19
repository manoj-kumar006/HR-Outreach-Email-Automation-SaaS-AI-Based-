from database import engine
from sqlalchemy import inspect

inspector = inspect(engine)
columns = inspector.get_columns('users')
print("Columns in 'users' table:")
for column in columns:
    print(f"- {column['name']}")

tables = inspector.get_table_names()
print("\nTables in database:")
for table in tables:
    print(f"- {table}")
