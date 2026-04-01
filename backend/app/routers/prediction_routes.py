from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .. import database, schemas, ml_utils, models, recommendations

router = APIRouter()


@router.post("/predict")
def predict(data: schemas.PredictionInput, db: Session = Depends(database.get_db)):
    risk, score = ml_utils.predict(data)
    recs = recommendations.get_recommendations(data,risk)

    record = models.Prediction(
        project_name=data.project_name,
        risk=risk,
        score=score
    )

    db.add(record)
    db.commit()

    return {
        "risk": risk,
        "score": score,
        "recommendations": recs
    }