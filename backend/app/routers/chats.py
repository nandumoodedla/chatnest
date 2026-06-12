from fastapi import APIRouter, Depends

from app.supabase_client import supabase

from app.models.chat import (
    CreateChatRequest,
    DirectChatRequest
)

from app.services.chat_service import (
    create_chat,
    get_chats,
    create_direct_chat,
    get_last_message
)

from app.dependencies.auth import (
    get_current_user
)
from app.services.read_service import (
    mark_chat_read
)
router = APIRouter(
    prefix="/chats",
    tags=["Chats"]
)


@router.post("/")
def create_chat_route(
    payload: CreateChatRequest
):

    return create_chat(
        payload.title,
        payload.creator_id,
        payload.is_group
    )


@router.post("/direct")
def create_direct_chat_route(
    payload: DirectChatRequest,
    user=Depends(get_current_user)
):

    return create_direct_chat(
        user.id,
        payload.target_user_id
    )


@router.get("/")
def get_chats_route():

    return get_chats()

@router.get(
    "/{chat_id}/last-message"
)
def get_last_message_route(
    chat_id: str
):

    return get_last_message(
        chat_id
    )

@router.post("/{chat_id}/participants")
def add_participant(
    chat_id: str,
    user_id: str
):

    existing = (
        supabase
        .table("chat_participants")
        .select("*")
        .eq("chat_id", chat_id)
        .eq("user_id", user_id)
        .execute()
    )

    if existing.data:
        return {
            "message": "User already exists in chat"
        }

    result = (
        supabase
        .table("chat_participants")
        .insert({
            "chat_id": chat_id,
            "user_id": user_id
        })
        .execute()
    )

    return result.data


@router.get("/{chat_id}/participants")
def get_chat_participants(
    chat_id: str
):

    participant_rows = (
        supabase
        .table("chat_participants")
        .select("user_id")
        .eq("chat_id", chat_id)
        .execute()
    )

    user_ids = [
        row["user_id"]
        for row in participant_rows.data
    ]

    if not user_ids:
        return []

    users = (
        supabase
        .table("profiles")
        .select(
            "id,username,avatar_url"
        )
        .in_(
            "id",
            user_ids
        )
        .execute()
    )

    return users.data

@router.put(
    "/{chat_id}/read"
)

def mark_chat_read_route(
    chat_id: str,
    user=Depends(
        get_current_user
    )
):

    return mark_chat_read(
        chat_id,
        user.id
    )

@router.delete("/{chat_id}")
def delete_chat_route(
    chat_id: str,
    user=Depends(get_current_user)
):

    result = (
        supabase
        .table("chat_participants")
        .delete()
        .eq("chat_id", chat_id)
        .eq("user_id", user.id)
        .execute()
    )

    return {
        "message": "Chat removed"
    }