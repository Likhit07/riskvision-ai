from pydantic import BaseModel


class UserCreate(BaseModel):
    email: str
    password: str


class OTPVerify(BaseModel):
    email: str
    otp: str


class Login(BaseModel):
    email: str
    password: str


class PredictionInput(BaseModel):
    project_name: str
    project_duration: float
    budget_allocated: float
    budget_used: float
    team_size: int
    task_completion_percentage: float
    open_issues: int
    deadline_adherence: float
    resource_utilization: float

from pydantic import BaseModel

class OTPVerify(BaseModel):
    email: str
    otp: str


class ResetPassword(BaseModel):
    email: str
    otp: str
    password: str