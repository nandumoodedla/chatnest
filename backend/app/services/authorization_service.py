from app.supabase_client import supabase


def is_chat_member(
    chat_id: str,
    user_id: str
):

    result = (
        supabase
        .table("chat_participants")
        .select("*")
        .eq("chat_id", chat_id)
        .eq("user_id", user_id)
        .execute()
    )

    return len(result.data) > 0