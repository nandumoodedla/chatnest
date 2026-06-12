from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.supabase_client import supabase

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    token = credentials.credentials

    try:

        user_response = (
            supabase.auth.get_user(token)
        )

        return user_response.user

    except Exception:

        raise HTTPException(
            status_code=401,
            detail="Invalid Token"
        )