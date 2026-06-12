from app.supabase_client import supabase


def create_chat(
    title,
    creator_id,
    is_group
):

    chat_result = (
        supabase
        .table("chats")
        .insert({
            "title": title,
            "created_by": creator_id,
            "is_group": is_group
        })
        .execute()
    )

    chat = chat_result.data[0]

    supabase.table(
        "chat_participants"
    ).insert({
        "chat_id": chat["id"],
        "user_id": creator_id
    }).execute()

    return chat


def get_chats():

    result = (
        supabase
        .table("chats")
        .select("*")
        .order("updated_at", desc=True)
        .execute()
    )

    return result.data


def create_direct_chat(
    current_user_id: str,
    target_user_id: str
):

    current_user_chats = (
        supabase
        .table("chat_participants")
        .select("chat_id")
        .eq("user_id", current_user_id)
        .execute()
    )

    current_chat_ids = [
        row["chat_id"]
        for row in current_user_chats.data
    ]

    if current_chat_ids:

        target_user_chats = (
            supabase
            .table("chat_participants")
            .select("chat_id")
            .eq("user_id", target_user_id)
            .in_(
                "chat_id",
                current_chat_ids
            )
            .execute()
        )

        common_chat_ids = [
            row["chat_id"]
            for row in target_user_chats.data
        ]

        for chat_id in common_chat_ids:

            chat = (
                supabase
                .table("chats")
                .select("*")
                .eq("id", chat_id)
                .eq("is_group", False)
                .execute()
            )

            if chat.data:
                return chat.data[0]

    chat_result = (
        supabase
        .table("chats")
        .insert({
            "title": "Direct Message",
            "created_by": current_user_id,
            "is_group": False
        })
        .execute()
    )

    chat = chat_result.data[0]

    supabase.table(
        "chat_participants"
    ).insert([
        {
            "chat_id": chat["id"],
            "user_id": current_user_id
        },
        {
            "chat_id": chat["id"],
            "user_id": target_user_id
        }
    ]).execute()

    return chat

def get_last_message(chat_id: str):

    result = (
        supabase
        .table("messages")
        .select("*")
        .eq("chat_id", chat_id)
        .order(
            "created_at",
            desc=True
        )
        .limit(1)
        .execute()
    )

    if not result.data:
        return None

    return result.data[0]