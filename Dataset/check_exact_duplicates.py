import pandas as pd

PATH = "processed/cleaned/complaints_cleaned.csv"

df = pd.read_csv(PATH)

print("=" * 60)
print("EXACT DUPLICATE TEXT ANALYSIS")
print("=" * 60)

normalized_text = (
    df["complaint_text"]
    .fillna("")
    .astype(str)
    .str.lower()
    .str.replace(r"\s+", " ", regex=True)
    .str.strip()
)

duplicate_mask = normalized_text.duplicated(keep=False)

print("Total complaints:", len(df))
print("Complaints in repeated text groups:", duplicate_mask.sum())
print("Unique repeated text groups:", normalized_text[duplicate_mask].nunique())

print("\nLargest repeated text groups:")
print(
    normalized_text[duplicate_mask]
    .value_counts()
    .head(20)
    .to_string()
)

df["normalized_text"] = normalized_text

repeated_df = df[duplicate_mask].sort_values("normalized_text")
repeated_df.to_csv(
    "processed/cleaned/exact_duplicate_complaints.csv",
    index=False
)

print("\nSaved:")
print("processed/cleaned/exact_duplicate_complaints.csv")
print("=" * 60)