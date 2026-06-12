from datetime import (
    datetime,
    timezone
)

from app.supabase_client import supabase


def mark_chat_read(
    chat_id,
    user_id
):

    result = (
        supabase
        .table("chat_reads")
        .upsert({
            "chat_id": chat_id,
            "user_id": user_id,
            "last_read_at":
                datetime.now(
                    timezone.utc
                ).isoformat()
        })
        .execute()
    )

    return result.data