from fastapi import FastAPI
from .database import Base, engine
from .routers import auth_routes, prediction_routes
from dotenv import load_dotenv
load_dotenv()
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)
app = FastAPI()

origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



app.include_router(auth_routes.router, prefix="/auth")
app.include_router(prediction_routes.router, prefix="/predict")