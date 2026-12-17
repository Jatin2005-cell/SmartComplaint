import pandas as pd

issues = pd.read_csv("processed/cleaned/issues_cleaned.csv")
classification = pd.read_csv(
    "processed/cleaned/classification_cleaned.csv"
)

print("ISSUES COLUMNS:")
print(issues.columns.tolist())

print("\nCLASSIFICATION COLUMNS:")
print(classification.columns.tolist())