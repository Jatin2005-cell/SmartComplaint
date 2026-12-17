import os
import pandas as pd


INPUT_DIR = "processed/cleaned"


complaints = pd.read_csv(
    os.path.join(INPUT_DIR, "complaints_cleaned.csv")
)

issues = pd.read_csv(
    os.path.join(INPUT_DIR, "issues_cleaned.csv")
)

classification = pd.read_csv(
    os.path.join(INPUT_DIR, "classification_cleaned.csv")
)


print("=" * 60)
print("CLEANED DATASET VALIDATION")
print("=" * 60)


# Basic counts
print("\nBASIC COUNTS")
print("Complaints:", len(complaints))
print("Issues:", len(issues))
print("Classification rows:", len(classification))


# Missing values
print("\nMISSING VALUES")

print("\nComplaints:")
print(complaints.isnull().sum())

print("\nIssues:")
print(issues.isnull().sum())

print("\nClassification:")
print(classification.isnull().sum())


# Duplicate IDs
print("\nDUPLICATE IDS")

print(
    "Duplicate complaint IDs:",
    complaints["complaint_id"].duplicated().sum()
)

print(
    "Duplicate issue IDs:",
    issues["issue_id"].duplicated().sum()
)


# Relationship checks
complaint_ids = set(complaints["complaint_id"].astype(str))

issue_complaint_ids = set(issues["complaint_id"].astype(str))

classification_complaint_ids = set(
    classification["complaint_id"].astype(str)
)


orphan_issue_ids = issue_complaint_ids - complaint_ids
orphan_classification_ids = classification_complaint_ids - complaint_ids


print("\nRELATIONSHIP CHECKS")

print(
    "Orphan issue complaint IDs:",
    len(orphan_issue_ids)
)

print(
    "Orphan classification complaint IDs:",
    len(orphan_classification_ids)
)


# Issue ID relationship
issue_ids = set(issues["issue_id"].astype(str))

classification_issue_ids = set(
    classification["issue_id"].astype(str)
)

missing_in_classification = issue_ids - classification_issue_ids
missing_in_issues = classification_issue_ids - issue_ids


print(
    "Issues missing in classification:",
    len(missing_in_classification)
)

print(
    "Classification issues missing in issues:",
    len(missing_in_issues)
)


# Noise check
noise_ids = [
    "M03297",
    "M03302",
    "M03303",
    "M03305",
    "M03407",
    "M03458",
    "M03545",
]

remaining_noise = complaints[
    complaints["complaint_id"].astype(str).isin(noise_ids)
]

print("\nNOISE CHECK")
print("Remaining noise complaints:", len(remaining_noise))


# Text quality
text_lengths = complaints["complaint_text"].astype(str).str.len()

print("\nTEXT QUALITY")
print("Empty texts:", (text_lengths == 0).sum())
print("Texts shorter than 5 chars:", (text_lengths < 5).sum())
print("Texts shorter than 10 chars:", (text_lengths < 10).sum())


print("\n" + "=" * 60)
print("VALIDATION COMPLETE")
print("=" * 60)