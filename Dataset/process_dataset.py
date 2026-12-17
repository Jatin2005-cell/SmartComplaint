import json
from pathlib import Path
import pandas as pd


BASE_DIR = Path(__file__).parent
RAW_DIR = BASE_DIR / "raw"
OUTPUT_DIR = BASE_DIR / "processed"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# ============================================================
# HELPERS
# ============================================================

def load_jsonl(path):
    records = []

    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                records.append(json.loads(line))

    return records


def normalize_severity(value):
    if not value:
        return None

    value = str(value).strip().upper()

    mapping = {
        "LOW": "LOW",
        "MEDIUM": "MEDIUM",
        "HIGH": "HIGH",
        "URGENT": "CRITICAL",
        "CRITICAL": "CRITICAL",
    }

    return mapping.get(value)


def detect_language(text):
    """
    Simple heuristic.
    This is not a production language detector.
    """

    text = str(text).lower()

    hinglish_words = [
        "bhai",
        "hai",
        "mein",
        "me",
        "ka",
        "ki",
        "ke",
        "nahi",
        "nahin",
        "please",
        "pls",
        "kr",
        "kar",
        "ho",
        "raha",
        "rha",
        "chahiye",
    ]

    if any(word in text.split() for word in hinglish_words):
        return "hinglish"

    return "english"


def map_department(category):
    mapping = {
        "plumbing": "Plumbing",
        "electrical": "Electrical",
        "structural": "Maintenance",
        "hvac": "HVAC",
        "appliance": "Maintenance",
        "pest": "Pest Control",
        "carpentry": "Carpentry",
        "access_security": "Security",
        "common_area": "Maintenance",
        "painting": "Maintenance",
        "cleanliness": "Housekeeping",
    }

    return mapping.get(category, "Maintenance")


# ============================================================
# 1. PROCESS MAINTENANCE DATASET
# ============================================================

print("\nLoading maintenance dataset...")

maintenance_files = [
    ("maintenance_train.jsonl", "train"),
    ("maintenance_validation.jsonl", "validation"),
    ("maintenance_test.jsonl", "test"),
]

complaints = []
issues = []

complaint_counter = 1
issue_counter = 1

for filename, split in maintenance_files:

    path = RAW_DIR / filename

    if not path.exists():
        print(f"WARNING: {filename} not found")
        continue

    records = load_jsonl(path)

    for record in records:

        complaint_id = f"M{complaint_counter:05d}"
        complaint_counter += 1

        text = record.get("ticket_text", "").strip()

        complaints.append({
            "complaint_id": complaint_id,
            "complaint_text": text,
            "is_maintenance_request": record.get(
                "is_maintenance_request"
            ),
            "language": detect_language(text),
            "source": "maintenance",
            "source_split": split,
        })

        record_issues = record.get("issues", [])

        for issue in record_issues:

            category = str(
                issue.get("category", "")
            ).strip().lower()

            issue_type = str(
                issue.get("sub_category", "")
            ).strip().lower()

            location = str(
                issue.get("location", "")
            ).strip().lower()

            severity = normalize_severity(
                issue.get("urgency")
            )

            issues.append({
                "issue_id": f"M-I{issue_counter:05d}",
                "complaint_id": complaint_id,
                "category": category,
                "issue_type": issue_type,
                "severity": severity,
                "department": map_department(category),
                "location": location,
                "source": "maintenance",
                "source_split": split,
            })

            issue_counter += 1


# ============================================================
# 2. PROCESS UNIVERSITY DATASET
# ============================================================

print("Loading university dataset...")

university_files = [
    ("university_train.csv", "train"),
    ("university_test.csv", "test"),
]

university_records = []

for filename, split in university_files:

    path = RAW_DIR / filename

    if not path.exists():
        print(f"WARNING: {filename} not found")
        continue

    df = pd.read_csv(path)

    for _, row in df.iterrows():

        category = str(
            row["Category"]
        ).strip()

        # Keep only domains relevant to our system.
        if category not in ["Infrastructure", "Technical"]:
            continue

        text = str(
            row["Complaint_Description"]
        ).strip()

        university_records.append({
            "complaint_text": text,
            "category_original": category,
            "department": str(
                row["Primary_Department"]
            ).strip(),
            "severity": normalize_severity(
                row["Severity"]
            ),
            "issue_type": str(
                row["Aspects"]
            ).strip(),
            "duplicate_group": row[
                "Complaint_Group_ID"
            ],
            "language": detect_language(text),
            "source": "university",
            "source_split": split,
        })


# ============================================================
# 3. CREATE UNIVERSITY COMPLAINT + ISSUE RECORDS
# ============================================================

for record in university_records:

    complaint_id = f"U{complaint_counter:05d}"
    complaint_counter += 1

    complaints.append({
        "complaint_id": complaint_id,
        "complaint_text": record["complaint_text"],
        "is_maintenance_request": True,
        "language": record["language"],
        "source": record["source"],
        "source_split": record["source_split"],
    })

    # Normalize university categories.
    original_category = record["category_original"]

    if original_category == "Technical":
        category = "it"
    else:
        category = "infrastructure"

    issues.append({
        "issue_id": f"U-I{issue_counter:05d}",
        "complaint_id": complaint_id,
        "category": category,
        "issue_type": record["issue_type"].lower(),
        "severity": record["severity"],
        "department": record["department"],
        "location": "unspecified",
        "duplicate_group": record["duplicate_group"],
        "source": record["source"],
        "source_split": record["source_split"],
    })

    issue_counter += 1


# ============================================================
# 4. SAVE COMPLAINTS
# ============================================================

complaints_df = pd.DataFrame(complaints)

complaints_path = OUTPUT_DIR / "complaints.csv"

complaints_df.to_csv(
    complaints_path,
    index=False,
    encoding="utf-8"
)


# ============================================================
# 5. SAVE ISSUES
# ============================================================

issues_df = pd.DataFrame(issues)

issues_path = OUTPUT_DIR / "issues.csv"

issues_df.to_csv(
    issues_path,
    index=False,
    encoding="utf-8"
)


# ============================================================
# 6. CREATE CLASSIFICATION DATASET
# ============================================================

classification_df = issues_df.merge(
    complaints_df[
        [
            "complaint_id",
            "complaint_text",
            "is_maintenance_request",
            "language",
        ]
    ],
    on="complaint_id",
    how="left",
)

classification_df = classification_df[
    [
        "issue_id",
        "complaint_id",
        "complaint_text",
        "is_maintenance_request",
        "category",
        "issue_type",
        "severity",
        "department",
        "location",
        "language",
        "source",
        "source_split",
    ]
]

classification_path = (
    OUTPUT_DIR / "classification.csv"
)

classification_df.to_csv(
    classification_path,
    index=False,
    encoding="utf-8"
)


# ============================================================
# 7. SUMMARY
# ============================================================

print("\n" + "=" * 60)
print("PROCESSING COMPLETE")
print("=" * 60)

print("Total complaints:", len(complaints_df))
print("Total issues:", len(issues_df))
print(
    "University relevant complaints:",
    len(university_records)
)

print("\nCategory distribution:")
print(
    issues_df["category"]
    .value_counts()
)

print("\nSeverity distribution:")
print(
    issues_df["severity"]
    .value_counts()
)

print("\nOutput files:")

print(" -", complaints_path)
print(" -", issues_path)
print(" -", classification_path)