import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib


df = pd.read_csv("data/project_risk_dataset.csv")

X = df.drop("risk", axis=1)
y = df["risk"]

model = RandomForestClassifier()
model.fit(X, y)

joblib.dump(model, "model/risk_model.pkl")

print("Model trained!")