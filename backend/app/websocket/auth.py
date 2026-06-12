from app.supabase_client import supabase


def get_user_from_token(token: str):

    response = supabase.auth.get_user(token)

    return response.user