import json
from pathlib import Path
import pandas as pd

BASE = Path(__file__).parent
RAW = BASE / "raw"


# -----------------------------
# Maintenance Dataset
# -----------------------------

def load_jsonl(file_path):
    records = []

    with open(file_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                records.append(json.loads(line))

    return pd.DataFrame(records)


maintenance_files = [
    "maintenance_train.jsonl",
    "maintenance_validation.jsonl",
    "maintenance_test.jsonl",
]

maintenance_dfs = []

for file in maintenance_files:
    path = RAW / file

    if path.exists():
        df = load_jsonl(path)
        df["source_split"] = file.replace(
            "maintenance_", ""
        ).replace(".jsonl", "")

        maintenance_dfs.append(df)

maintenance = pd.concat(
    maintenance_dfs,
    ignore_index=True
)


print("\n" + "=" * 60)
print("MAINTENANCE DATASET")
print("=" * 60)

print("Total rows:", len(maintenance))

print("\nColumns:")
for col in maintenance.columns:
    print(" -", col)


print("\nMissing values:")
print(maintenance.isnull().sum())


# -----------------------------
# University Dataset
# -----------------------------

university_files = [
    "university_train.csv",
    "university_test.csv",
]

university_dfs = []

for file in university_files:
    path = RAW / file

    if path.exists():
        df = pd.read_csv(path)
        df["source_split"] = file.replace(
            "university_", ""
        ).replace(".csv", "")

        university_dfs.append(df)


university = pd.concat(
    university_dfs,
    ignore_index=True
)


print("\n" + "=" * 60)
print("UNIVERSITY DATASET")
print("=" * 60)

print("Total rows:", len(university))

print("\nColumns:")
for col in university.columns:
    print(" -", col)


print("\nMissing values:")
print(university.isnull().sum())


# -----------------------------
# Category Analysis
# -----------------------------

print("\n" + "=" * 60)
print("MAINTENANCE CATEGORIES")
print("=" * 60)

if "issues" in maintenance.columns:

    categories = []

    for issues in maintenance["issues"]:
        if isinstance(issues, list):
            for issue in issues:
                if isinstance(issue, dict):
                    categories.append(
                        issue.get("category")
                    )

    print(
        pd.Series(categories)
        .value_counts()
    )


# -----------------------------
# University Categories
# -----------------------------

print("\n" + "=" * 60)
print("UNIVERSITY CATEGORIES")
print("=" * 60)

if "Category" in university.columns:
    print(
        university["Category"]
        .value_counts()
    )


# -----------------------------
# Severity Analysis
# -----------------------------

print("\n" + "=" * 60)
print("UNIVERSITY SEVERITY")
print("=" * 60)

if "Severity" in university.columns:
    print(
        university["Severity"]
        .value_counts()
    )


print("\n" + "=" * 60)
print("ANALYSIS COMPLETE")
print("=" * 60)

# -----------------------------
# Maintenance Issue Analysis
# -----------------------------

print("\n" + "=" * 60)
print("MAINTENANCE SUB-CATEGORIES")
print("=" * 60)

sub_categories = []

for issues in maintenance["issues"]:
    if isinstance(issues, list):
        for issue in issues:
            if isinstance(issue, dict):
                value = issue.get("sub_category")

                if value:
                    sub_categories.append(value)

print(
    pd.Series(sub_categories)
    .value_counts()
)


print("\n" + "=" * 60)
print("MAINTENANCE LOCATIONS")
print("=" * 60)

locations = []

for issues in maintenance["issues"]:
    if isinstance(issues, list):
        for issue in issues:
            if isinstance(issue, dict):
                value = issue.get("location")

                if value:
                    locations.append(value)

print(
    pd.Series(locations)
    .value_counts()
)


print("\n" + "=" * 60)
print("MAINTENANCE URGENCY")
print("=" * 60)

urgencies = []

for issues in maintenance["issues"]:
    if isinstance(issues, list):
        for issue in issues:
            if isinstance(issue, dict):
                value = issue.get("urgency")

                if value:
                    urgencies.append(value)

print(
    pd.Series(urgencies)
    .value_counts()
)

print("\n" + "=" * 60)
print("SAMPLE MAINTENANCE RECORDS")
print("=" * 60)

for i in range(5):
    print(f"\nRecord {i + 1}:")
    print(json.dumps(
        maintenance.iloc[i].to_dict(),
        indent=2,
        ensure_ascii=False,
        default=str
    ))


print("\n" + "=" * 60)
print("SAMPLE UNIVERSITY RECORDS")
print("=" * 60)

for i in range(5):
    print(f"\nRecord {i + 1}:")
    print(
        university.iloc[i].to_dict()
    )