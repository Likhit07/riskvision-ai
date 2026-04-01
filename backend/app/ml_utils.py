import joblib
import numpy as np

model = joblib.load("model/risk_model.pkl")


def predict(data):
    arr = np.array([[
        data.project_duration,
        data.budget_allocated,
        data.budget_used,
        data.team_size,
        data.task_completion_percentage,
        data.open_issues,
        data.deadline_adherence,
        data.resource_utilization
    ]])

    pred = model.predict(arr)[0]
    probs = model.predict_proba(arr)[0]

    class_map = list(model.classes_)
    prob_dict = dict(zip(class_map, probs))

    # Proper bounded scoring
    if pred == "Low":
        score = prob_dict["Low"] * 40          # 0–40
    elif pred == "Medium":
        score = 40 + prob_dict["Medium"] * 30  # 40–70
    else:  # High
        score = 70 + prob_dict["High"] * 30    # 70–100

    return pred, round(score, 2)