
import pandas as pd
import sqlite3
import zipfile
import urllib.request
from pathlib import Path

# Get backend directory
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

# Create data folder if it doesn't exist
DATA_DIR.mkdir(exist_ok=True)

# Dataset download URL
URL = "https://archive.ics.uci.edu/static/public/445/absenteeism+at+work.zip"

ZIP_PATH = DATA_DIR / "absenteeism.zip"
CSV_PATH = DATA_DIR / "Absenteeism_at_work.csv"
DB_PATH = DATA_DIR / "absenteeism.db"

# Download dataset
print("Downloading dataset...")
urllib.request.urlretrieve(URL, ZIP_PATH)

# Extract CSV file
print("Extracting dataset...")
with zipfile.ZipFile(ZIP_PATH, "r") as zip_ref:
    zip_ref.extractall(DATA_DIR)

# Read CSV file
print("Reading dataset...")
df = pd.read_csv(CSV_PATH, sep=";")

# Clean column names
df.columns = (
    df.columns
    .str.strip()
    .str.replace(r"[^A-Za-z0-9]+", "_", regex=True)
    .str.strip("_")
)

# Store dataset in SQLite
print("Creating SQLite database...")

connection = sqlite3.connect(DB_PATH)

df.to_sql(
    "absenteeism",
    connection,
    if_exists="replace",
    index=False
)

connection.close()

print("\nDatabase created successfully!")
print("Dataset shape:", df.shape)
print("Database path:", DB_PATH)
print("Columns:", df.columns.tolist())
