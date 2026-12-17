import pandas as pd
from pathlib import Path

SOURCE_DIR = Path("processed/cleaned")
FINAL_DIR = Path("processed/final")

FINAL_DIR.mkdir(parents=True, exist_ok=True)

files = {
    "complaints_cleaned.csv": "final_complaints.csv",
    "issues_cleaned.csv": "final_issues.csv",
    "classification_cleaned.csv": "final_classification.csv",
}

for source_name, final_name in files.items():
    source_path = SOURCE_DIR / source_name
    final_path = FINAL_DIR / final_name

    df = pd.read_csv(source_path)
    df.to_csv(final_path, index=False)

    print(f"Exported: {final_path}")
    print(f"Rows: {len(df)}")
    print(f"Columns: {len(df.columns)}")
    print("-" * 50)

print("\nFINAL DATASET EXPORT COMPLETE")