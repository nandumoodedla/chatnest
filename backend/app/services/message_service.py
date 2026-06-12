from app.supabase_client import supabase


def send_message(chat_id, sender_id, content):

    result = (
        supabase
        .table("messages")
        .insert({
            "chat_id": chat_id,
            "sender_id": sender_id,
            "content": content
        })
        .execute()
    )

    return result.data


def get_messages(chat_id):

    result = (
        supabase
        .table("messages")
        .select("*")
        .eq("chat_id", chat_id)
        .eq("deleted", False)
        .order("created_at")
        .execute()
    )

    return result.data

def edit_message(
    message_id,
    content
):

    existing = (
        supabase
        .table("messages")
        .select("*")
        .eq("id", message_id)
        .single()
        .execute()
    )

    if not existing.data:
        return None

    if existing.data["deleted"]:
        return {
            "error":
            "Cannot edit deleted message"
        }

    result = (
        supabase
        .table("messages")
        .update({
            "content": content,
            "edited": True
        })
        .eq("id", message_id)
        .execute()
    )

    return result.data[0]

def delete_message(
    message_id
):

    result = (
        supabase
        .table("messages")
        .update({
            "deleted": True
        })
        .eq(
            "id",
            message_id
        )
        .execute()
    )

    return result.data[0]

def create_message(
    chat_id,
    sender_id,
    content
):

    result = (
        supabase
        .table("messages")
        .insert({
            "chat_id": chat_id,
            "sender_id": sender_id,
            "content": content
        })
        .execute()
    )

    return result.data[0]

from datetime import (
    datetime,
    timezone
)

def mark_message_read(
    message_id
):

    result = (
        supabase
        .table("messages")
        .update({
            "read_at":
                datetime.now(
                    timezone.utc
                ).isoformat()
        })
        .eq(
            "id",
            message_id
        )
        .execute()
    )

    return result.data[0]