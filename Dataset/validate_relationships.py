import pandas as pd

complaints = pd.read_csv("processed/cleaned/complaints_cleaned.csv")
issues = pd.read_csv("processed/cleaned/issues_cleaned.csv")
classification = pd.read_csv(
    "processed/cleaned/classification_cleaned.csv"
)

print("=" * 60)
print("FINAL DATASET RELATIONSHIP VALIDATION")
print("=" * 60)

complaint_ids = set(complaints["complaint_id"].dropna())
issue_ids = set(issues["issue_id"].dropna())

missing_complaint_refs = set(
    issues["complaint_id"].dropna()
) - complaint_ids

missing_issue_refs = set(
    classification["issue_id"].dropna()
) - issue_ids

print("\nRow counts:")
print("Complaints:", len(complaints))
print("Issues:", len(issues))
print("Classification:", len(classification))

print("\nDuplicate IDs:")
print("Duplicate complaint IDs:", complaints["complaint_id"].duplicated().sum())
print("Duplicate issue IDs:", issues["issue_id"].duplicated().sum())
print(
    "Duplicate classification issue IDs:",
    classification["issue_id"].duplicated().sum()
)

print("\nBroken relationships:")
print(
    "Issues with missing complaint reference:",
    len(missing_complaint_refs)
)
print(
    "Classification with missing issue reference:",
    len(missing_issue_refs)
)

print("\nUnique values:")
print("Categories:", issues["category"].nunique())
print("Severities:", issues["severity"].nunique())
print("Departments:", issues["department"].nunique())

print("\nDepartment values:")
print(sorted(issues["department"].dropna().unique()))

print("\nCategory values:")
print(sorted(issues["category"].dropna().unique()))

print("\nSeverity values:")
print(sorted(issues["severity"].dropna().unique()))

print("\n" + "=" * 60)
print("VALIDATION COMPLETE")
print("=" * 60)