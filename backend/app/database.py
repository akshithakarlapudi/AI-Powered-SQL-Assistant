
from pathlib import Path
from langchain_community.utilities import SQLDatabase

# Locate the backend folder
BASE_DIR = Path(__file__).resolve().parents[1]

# Locate SQLite database
DB_PATH = BASE_DIR / "data" / "absenteeism.db"

# Connect SQLite with LangChain
db = SQLDatabase.from_uri(
    f"sqlite:///{DB_PATH.as_posix()}"
)

# Test database connection
if __name__ == "__main__":

    print("Database connected successfully!")

    # Display available tables
    print("\nAvailable Tables:")
    print(db.get_usable_table_names())

    # Display table structure
    print("\nTable Information:")
    print(db.get_table_info())

    # Execute a sample SQL query
    result = db.run(
        "SELECT COUNT(*) AS total_records FROM absenteeism"
    )

    print("\nTotal Records:")
    print(result)
