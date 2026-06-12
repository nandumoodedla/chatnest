from datetime import datetime, timezone

from app.supabase_client import supabase



def set_user_online(user_id: str):

    print("ONLINE:", user_id)

    supabase.table(
        "profiles"
    ).update({
        "is_online": True
    }).eq(
        "id",
        user_id
    ).execute()


def set_user_offline(user_id: str):

    print("OFFLINE:", user_id)

    supabase.table(
        "profiles"
    ).update({
        "is_online": False,
        "last_seen": datetime.now(
            timezone.utc
        ).isoformat()
    }).eq(
        "id",
        user_id
    ).execute()        