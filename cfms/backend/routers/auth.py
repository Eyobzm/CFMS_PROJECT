from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth_utils import create_access_token, get_current_user, verify_password
from database import get_db
from models import Staff
from schemas import ForgotPasswordRequest, LoginRequest, TokenResponse, UserInfo

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Staff).where(Staff.Employee_Number == payload.employee_number)
    )
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.Password_Hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if user.Status != "Active":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is not active")
    token = create_access_token({"sub": str(user.StaffID), "role": user.Role})
    name = f"{user.First_Name} {user.Last_Name}"
    return TokenResponse(
        access_token=token,
        user=UserInfo(
            id=user.StaffID,
            name=name,
            role=user.Role,
            employee_number=user.Employee_Number,
            profile_photo_path=user.Profile_Photo_Path,
        ),
    )


@router.get("/me", response_model=UserInfo)
async def get_me(user: Staff = Depends(get_current_user)):
    return UserInfo(
        id=user.StaffID,
        name=f"{user.First_Name} {user.Last_Name}",
        role=user.Role,
        employee_number=user.Employee_Number,
        profile_photo_path=user.Profile_Photo_Path,
    )


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Staff).where(Staff.Employee_Number == payload.employee_number)
    )
    user = result.scalar_one_or_none()
    if not user or (user.Email and user.Email.lower() != payload.email.lower()):
        return {"message": "If the account exists, password reset instructions have been sent."}
    return {
        "message": "If the account exists, password reset instructions have been sent.",
        "note": "Password reset via email is not yet configured. Contact your administrator.",
    }
