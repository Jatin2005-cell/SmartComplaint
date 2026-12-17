import pandas as pd

ISSUES_PATH = "processed/cleaned/issues_cleaned.csv"
COMPLAINTS_PATH = "processed/cleaned/complaints_cleaned.csv"

issues = pd.read_csv(ISSUES_PATH)
complaints = pd.read_csv(COMPLAINTS_PATH)

duplicate_data = issues.dropna(subset=["duplicate_group"]).copy()
duplicate_data["duplicate_group"] = duplicate_data["duplicate_group"].astype(str)

group_sizes = duplicate_data.groupby("duplicate_group").size()
largest_groups = group_sizes.sort_values(ascending=False).head(10).index

merged = duplicate_data.merge(
    complaints[["complaint_id", "complaint_text"]],
    on="complaint_id",
    how="left"
)

for group_id in largest_groups:
    print("\n" + "=" * 80)
    print("DUPLICATE GROUP:", group_id)
    print("=" * 80)

    group_rows = merged[merged["duplicate_group"] == group_id]

    print(
        group_rows[
            [
                "complaint_id",
                "issue_id",
                "category",
                "issue_type",
                "severity",
                "complaint_text"
            ]
        ].to_string(index=False)
    )