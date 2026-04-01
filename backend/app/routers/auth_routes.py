from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import models, schemas, database, auth, email_utils

router = APIRouter()


# ================= REGISTER =================
@router.post("/register")
def register(user: schemas.UserCreate, db: Session = Depends(database.get_db)):

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(400, "Email already registered")

    hashed = auth.hash_password(user.password)

    new_user = models.User(
        email=user.email,
        password=hashed,
        is_verified=False
    )

    db.add(new_user)
    db.commit()

    email_utils.send_otp(user.email)

    return {"message": "OTP sent"}


# ================= VERIFY (AUTO LOGIN) =================
@router.post("/verify")
def verify(data: schemas.OTPVerify, db: Session = Depends(database.get_db)):

    user = db.query(models.User).filter(
        models.User.email == data.email
    ).first()

    if not user:
        raise HTTPException(404, "User not found")

    if not email_utils.verify_otp(data.email, data.otp):
        raise HTTPException(400, "Invalid OTP")

    user.is_verified = True
    db.commit()

    # 🔥 AUTO LOGIN TOKEN
    token = auth.create_token({"sub": user.email})

    return {
        "message": "Verified",
        "access_token": token
    }


# ================= RESEND OTP =================
@router.post("/resend-otp")
def resend_otp(data: schemas.OTPVerify):

    email_utils.send_otp(data.email)

    return {"message": "OTP resent"}


# ================= LOGIN =================
@router.post("/login")
def login(data: schemas.Login, db: Session = Depends(database.get_db)):

    user = db.query(models.User).filter(
        models.User.email == data.email
    ).first()

    if not user or not auth.verify_password(data.password, user.password):
        raise HTTPException(401, "Invalid credentials")

    if not user.is_verified:
        raise HTTPException(403, "Please verify your email first")

    token = auth.create_token({"sub": user.email})

    return {"access_token": token}


# ================= FORGOT PASSWORD =================
@router.post("/forgot-password")
def forgot_password(data: schemas.OTPVerify):

    email_utils.send_otp(data.email)

    return {"message": "OTP sent for password reset"}


# ================= RESET PASSWORD =================
@router.post("/reset-password")
def reset_password(data: schemas.UserCreate, db: Session = Depends(database.get_db)):

    if not email_utils.verify_otp(data.email, data.otp):
        raise HTTPException(400, "Invalid OTP")

    user = db.query(models.User).filter(
        models.User.email == data.email
    ).first()

    if not user:
        raise HTTPException(404, "User not found")

    user.password = auth.hash_password(data.password)
    db.commit()

    return {"message": "Password reset successful"}