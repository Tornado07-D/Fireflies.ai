import sqlite3
import os

db_path = "fireflies.db"

if os.path.exists(db_path):
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("ALTER TABLE meetings ADD COLUMN is_favorite BOOLEAN DEFAULT 0;")
        conn.commit()
        print("Successfully added is_favorite column.")
    except sqlite3.OperationalError as e:
        print(f"Migration error or already applied: {e}")
    finally:
        conn.close()
else:
    print("Database not found.")
