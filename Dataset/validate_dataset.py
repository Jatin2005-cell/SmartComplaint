import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).parent
PROCESSED_DIR = BASE_DIR / "processed"

complaints = pd.read_csv(
    PROCESSED_DIR / "complaints.csv"
)

issues = pd.read_csv(
    PROCESSED_DIR / "issues.csv"
)

classification = pd.read_csv(
    PROCESSED_DIR / "classification.csv"
)


print("\n" + "=" * 60)
print("DATASET VALIDATION")
print("=" * 60)


# --------------------------------------------------
# Basic counts
# --------------------------------------------------

print("\nBasic counts")

print("Complaints:", len(complaints))
print("Issues:", len(issues))
print("Classification rows:", len(classification))


# --------------------------------------------------
# Missing values
# --------------------------------------------------

print("\n" + "=" * 60)
print("MISSING VALUES")
print("=" * 60)

print("\nComplaints:")
print(complaints.isnull().sum())

print("\nIssues:")
print(issues.isnull().sum())

print("\nClassification:")
print(classification.isnull().sum())


# --------------------------------------------------
# Duplicate IDs
# --------------------------------------------------

print("\n" + "=" * 60)
print("DUPLICATE IDS")
print("=" * 60)

print(
    "Duplicate complaint IDs:",
    complaints["complaint_id"].duplicated().sum()
)

print(
    "Duplicate issue IDs:",
    issues["issue_id"].duplicated().sum()
)


# --------------------------------------------------
# Category distribution
# --------------------------------------------------

print("\n" + "=" * 60)
print("CATEGORIES")
print("=" * 60)

print(
    classification["category"]
    .value_counts()
)


# --------------------------------------------------
# Severity
# --------------------------------------------------

print("\n" + "=" * 60)
print("SEVERITY")
print("=" * 60)

print(
    classification["severity"]
    .value_counts()
)


# --------------------------------------------------
# Departments
# --------------------------------------------------

print("\n" + "=" * 60)
print("DEPARTMENTS")
print("=" * 60)

print(
    classification["department"]
    .value_counts()
)


# --------------------------------------------------
# Locations
# --------------------------------------------------

print("\n" + "=" * 60)
print("LOCATIONS")
print("=" * 60)

print(
    classification["location"]
    .value_counts()
)


# --------------------------------------------------
# Sources
# --------------------------------------------------

print("\n" + "=" * 60)
print("SOURCE")
print("=" * 60)

print(
    classification["source"]
    .value_counts()
)


# --------------------------------------------------
# Splits
# --------------------------------------------------

print("\n" + "=" * 60)
print("SOURCE SPLITS")
print("=" * 60)

print(
    classification[
        ["source", "source_split"]
    ].value_counts()
)


# --------------------------------------------------
# Multi-issue complaints
# --------------------------------------------------

issue_counts = (
    issues
    .groupby("complaint_id")
    .size()
)

print("\n" + "=" * 60)
print("MULTI-ISSUE COMPLAINTS")
print("=" * 60)

print(
    "Complaints with multiple issues:",
    (issue_counts > 1).sum()
)

print(
    "Maximum issues in one complaint:",
    issue_counts.max()
)


print("\n" + "=" * 60)
print("VALIDATION COMPLETE")
print("=" * 60)

# --------------------------------------------------
# DUPLICATE GROUP LEAKAGE CHECK
# --------------------------------------------------

print("\n" + "=" * 60)
print("DUPLICATE GROUP LEAKAGE CHECK")
print("=" * 60)

university_groups = issues[
    issues["duplicate_group"].notna()
].copy()

if len(university_groups) > 0:

    group_splits = (
        university_groups
        .groupby("duplicate_group")["source_split"]
        .nunique()
    )

    leaking_groups = group_splits[
        group_splits > 1
    ]

    print(
        "Total duplicate groups:",
        len(group_splits)
    )

    print(
        "Groups appearing in multiple splits:",
        len(leaking_groups)
    )

    if len(leaking_groups) > 0:
        print("\nLeaking group IDs:")
        print(
            leaking_groups.head(20)
        )

else:
    print("No duplicate groups found.")


# --------------------------------------------------
# EXACT TEXT DUPLICATE CHECK
# --------------------------------------------------

print("\n" + "=" * 60)
print("EXACT TEXT DUPLICATES")
print("=" * 60)

text_duplicates = (
    classification
    .groupby("complaint_text")["source_split"]
    .nunique()
)

cross_split_duplicates = text_duplicates[
    text_duplicates > 1
]

print(
    "Texts appearing in multiple splits:",
    len(cross_split_duplicates)
)


# --------------------------------------------------
# EMPTY / SHORT TEXT CHECK
# --------------------------------------------------

print("\n" + "=" * 60)
print("TEXT QUALITY")
print("=" * 60)

classification["text_length"] = (
    classification["complaint_text"]
    .astype(str)
    .str.len()
)

print(
    "Empty texts:",
    (classification["text_length"] == 0).sum()
)

print(
    "Texts shorter than 5 chars:",
    (classification["text_length"] < 5).sum()
)

print(
    "Texts shorter than 10 chars:",
    (classification["text_length"] < 10).sum()
)