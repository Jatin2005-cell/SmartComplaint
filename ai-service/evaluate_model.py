import os
import time
import pandas as pd
from dotenv import load_dotenv
load_dotenv()
from groq import Groq
from sklearn.metrics import (
    accuracy_score,
    precision_recall_fscore_support,
    classification_report,
)

DATASET = r"C:\Users\jatin\Desktop\Minor Project\Dataset\processed\final\final_classification.csv"
OUTPUT = "evaluation_predictions.csv"

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

df = pd.read_csv(DATASET)
test = df[df["source_split"] == "test"].copy()

# Start with a small sample to control API usage.
test = test.head(10)

categories = [
    "plumbing", "electrical", "structural", "hvac", "appliance",
    "pest", "carpentry", "access_security", "common_area",
    "painting", "cleanliness", "infrastructure", "it",
]
severities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]

predictions = []

for _, row in test.iterrows():
    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",            
        messages=[
                {
                    "role": "system",
                    "content": (
                        "Classify the complaint into one allowed category "
                        "and severity. Categories: " + ", ".join(categories) +
                        ". Severities: " + ", ".join(severities) +
                        ". CRITICAL means immediate life-threatening danger; "
                        "HIGH means an urgent safety hazard; MEDIUM means "
                        "a repair needed without immediate danger; LOW means "
                        "a minor issue. Return only JSON with category and severity."
                    ),
                },
                {
                    "role": "user",
                    "content": str(row["complaint_text"]),
                },
            ],
            temperature=0,
            max_completion_tokens=100,
            response_format={"type": "json_object"},
        )

        import json
        result = json.loads(response.choices[0].message.content)

        category = result["category"]
        severity = result["severity"]

        if category not in categories or severity not in severities:
            raise ValueError("Invalid label returned")

        predictions.append({
            "complaint_text": row["complaint_text"],
            "true_category": row["category"],
            "pred_category": category,
            "true_severity": row["severity"],
            "pred_severity": severity,
        })

        print(f"Completed {len(predictions)}/{len(test)}")
        time.sleep(1)

    except Exception as exc:
        print("Prediction failed:", exc)

results = pd.DataFrame(predictions)
results.to_csv(OUTPUT, index=False)

if results.empty:
    raise SystemExit("No predictions succeeded; metrics cannot be calculated.")

for label_type in ["category", "severity"]:
    y_true = results[f"true_{label_type}"]
    y_pred = results[f"pred_{label_type}"]

    print(f"\n--- {label_type.upper()} ---")
    print("Accuracy:", round(accuracy_score(y_true, y_pred), 4))

    p, r, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="macro", zero_division=0
    )
    print("Macro Precision:", round(p, 4))
    print("Macro Recall:", round(r, 4))
    print("Macro F1:", round(f1, 4))

    print(classification_report(y_true, y_pred, zero_division=0))

print(f"\nPredictions saved to: {OUTPUT}")
print("NOTE: These results use only a 10-row pilot sample.")
