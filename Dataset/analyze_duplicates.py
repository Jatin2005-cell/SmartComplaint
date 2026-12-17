import pandas as pd


ISSUES_PATH = "processed/cleaned/issues_cleaned.csv"

issues = pd.read_csv(ISSUES_PATH)


print("=" * 60)
print("DUPLICATE GROUP ANALYSIS")
print("=" * 60)


# Remove missing duplicate groups
duplicate_data = issues.dropna(subset=["duplicate_group"]).copy()


# Convert group IDs to string
duplicate_data["duplicate_group"] = (
    duplicate_data["duplicate_group"].astype(str)
)


# Count issues in every duplicate group
group_sizes = (
    duplicate_data.groupby("duplicate_group")
    .size()
    .sort_values(ascending=False)
)


print("\nTotal duplicate groups:", len(group_sizes))

print("\nLargest duplicate groups:")
print(group_sizes.head(20).to_string())


print("\nDuplicate group size distribution:")
print(group_sizes.value_counts().sort_index().to_string())


# Count unique complaints in duplicate groups
complaints_per_group = (
    duplicate_data.groupby("duplicate_group")["complaint_id"]
    .nunique()
    .sort_values(ascending=False)
)


print("\nLargest groups by unique complaints:")
print(complaints_per_group.head(20).to_string())


# Show duplicate group summary
summary = pd.DataFrame({
    "issue_count": group_sizes,
    "unique_complaints": complaints_per_group
})


summary.to_csv(
    "processed/cleaned/duplicate_group_summary.csv"
)


print("\nSummary saved to:")
print("processed/cleaned/duplicate_group_summary.csv")


print("\n" + "=" * 60)
print("DUPLICATE GROUP ANALYSIS COMPLETE")
print("=" * 60)