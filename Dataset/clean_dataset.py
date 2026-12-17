import os
import pandas as pd


# Input and output paths
INPUT_DIR = "processed"
OUTPUT_DIR = "processed/cleaned"

os.makedirs(OUTPUT_DIR, exist_ok=True)


# Noise / meaningless complaint IDs identified during validation
NOISE_COMPLAINT_IDS = [
    "M03297",
    "M03302",
    "M03303",
    "M03305",
    "M03407",
    "M03458",
    "M03545",
]


# Read original processed datasets
complaints = pd.read_csv(
    os.path.join(INPUT_DIR, "complaints.csv")
)

issues = pd.read_csv(
    os.path.join(INPUT_DIR, "issues.csv")
)

classification = pd.read_csv(
    os.path.join(INPUT_DIR, "classification.csv")
)


# Normalize IDs to string before filtering
complaints["complaint_id"] = complaints["complaint_id"].astype(str)
issues["complaint_id"] = issues["complaint_id"].astype(str)
classification["complaint_id"] = (
    classification["complaint_id"].astype(str)
)


# Remove noise complaints
cleaned_complaints = complaints[
    ~complaints["complaint_id"].isin(NOISE_COMPLAINT_IDS)
].copy()


# Remove related issue records
cleaned_issues = issues[
    ~issues["complaint_id"].isin(NOISE_COMPLAINT_IDS)
].copy()


# Remove related classification records
cleaned_classification = classification[
    ~classification["complaint_id"].isin(NOISE_COMPLAINT_IDS)
].copy()


# Save cleaned datasets
cleaned_complaints.to_csv(
    os.path.join(OUTPUT_DIR, "complaints_cleaned.csv"),
    index=False
)

cleaned_issues.to_csv(
    os.path.join(OUTPUT_DIR, "issues_cleaned.csv"),
    index=False
)

cleaned_classification.to_csv(
    os.path.join(OUTPUT_DIR, "classification_cleaned.csv"),
    index=False
)


# Print summary
print("=" * 60)
print("DATASET CLEANING COMPLETE")
print("=" * 60)

print(f"Original complaints: {len(complaints)}")
print(f"Cleaned complaints: {len(cleaned_complaints)}")
print(f"Removed complaints: {len(complaints) - len(cleaned_complaints)}")

print(f"\nOriginal issues: {len(issues)}")
print(f"Cleaned issues: {len(cleaned_issues)}")
print(f"Removed issues: {len(issues) - len(cleaned_issues)}")

print(f"\nOriginal classification rows: {len(classification)}")
print(f"Cleaned classification rows: {len(cleaned_classification)}")
print(
    "Removed classification rows: "
    f"{len(classification) - len(cleaned_classification)}"
)

print("\nOutput files:")
print("- processed/cleaned/complaints_cleaned.csv")
print("- processed/cleaned/issues_cleaned.csv")
print("- processed/cleaned/classification_cleaned.csv")