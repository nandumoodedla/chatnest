from fastapi import APIRouter
from fastapi import Query
from fastapi import Depends

from app.supabase_client import supabase
from app.dependencies.auth import (
    get_current_user
)

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get("/{user_id}/status")
def get_user_status(user_id: str):

    result = (
        supabase
        .table("profiles")
        .select(
            "is_online,last_seen"
        )
        .eq("id", user_id)
        .single()
        .execute()
    )

    return result.data


@router.post("/login")
def login(
    email: str,
    password: str
):

    result = (
        supabase.auth
        .sign_in_with_password({
            "email": email,
            "password": password
        })
    )

    return result


@router.get("/me")
def get_me(
    user=Depends(get_current_user)
):

    profile = (
        supabase
        .table("profiles")
        .select("username")
        .eq("id", user.id)
        .single()
        .execute()
    )

    return {
        "id": user.id,
        "email": user.email,
        "username": profile.data["username"]
    }


@router.get("/profiles")
def get_profiles():

    result = (
        supabase
        .table("profiles")
        .select("*")
        .execute()
    )

    return result.data


@router.get("/search")
def search_users(
    username: str = Query(...)
):

    result = (
        supabase
        .table("profiles")
        .select(
            "id,username"
        )
        .ilike(
            "username",
            f"%{username}%"
        )
        .execute()
    )

    return result.data

from fastapi import APIRouter
from fastapi import Query
from fastapi import Depends

from app.supabase_client import supabase
from app.dependencies.auth import (
    get_current_user
)

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get("/{user_id}/status")
def get_user_status(user_id: str):

    result = (
        supabase
        .table("profiles")
        .select(
            "is_online,last_seen"
        )
        .eq("id", user_id)
        .single()
        .execute()
    )

    return result.data


@router.post("/login")
def login(
    email: str,
    password: str
):

    result = (
        supabase.auth
        .sign_in_with_password({
            "email": email,
            "password": password
        })
    )

    return result


@router.get("/me")
def get_me(
    user=Depends(get_current_user)
):

    profile = (
        supabase
        .table("profiles")
        .select("username")
        .eq("id", user.id)
        .single()
        .execute()
    )

    return {
        "id": user.id,
        "email": user.email,
        "username": profile.data["username"]
    }


@router.get("/profiles")
def get_profiles():

    result = (
        supabase
        .table("profiles")
        .select("*")
        .execute()
    )

    return result.data


@router.get("/search")
def search_users(
    username: str = Query(...)
):

    result = (
        supabase
        .table("profiles")
        .select(
            "id,username"
        )
        .ilike(
            "username",
            f"%{username}%"
        )
        .execute()
    )

    return result.data


@router.get("/{user_id}/chats")
def get_user_chats(
    user_id: str
):

    participant_rows = (
        supabase
        .table("chat_participants")
        .select("chat_id")
        .eq("user_id", user_id)
        .execute()
    )

    chat_ids = [
        row["chat_id"]
        for row in participant_rows.data
    ]

    if not chat_ids:
        return []

    chats = (
        supabase
        .table("chats")
        .select("*")
        .in_("id", chat_ids)
        .order(
            "updated_at",
            desc=True
        )
        .execute()
    )

    enriched_chats = []

    for chat in chats.data:

        if not chat["is_group"]:

            participants = (
                supabase
                .table("chat_participants")
                .select("user_id")
                .eq(
                    "chat_id",
                    chat["id"]
                )
                .execute()
            )

            other_user_id = None

            for participant in participants.data:

                if (
                    participant["user_id"]
                    != user_id
                ):
                    other_user_id = (
                        participant["user_id"]
                    )
                    break

            if other_user_id:

                profile = (
                    supabase
                    .table("profiles")
                    .select(
                        "username,is_online"
                    )
                    .eq(
                        "id",
                        other_user_id
                    )
                    .single()
                    .execute()
                )

                chat["title"] = (
                    profile.data["username"]
                )

                chat["is_online"] = (
                    profile.data["is_online"]
                )

        # UNREAD COUNT

        read_row = (
            supabase
            .table("chat_reads")
            .select("last_read_at")
            .eq(
                "chat_id",
                chat["id"]
            )
            .eq(
                "user_id",
                user_id
            )
            .execute()
        )

        if read_row.data:

            last_read_at = (
                read_row.data[0]["last_read_at"]
            )

            unread = (
                supabase
                .table("messages")
                .select(
                    "id",
                    count="exact"
                )
                .eq(
                    "chat_id",
                    chat["id"]
                )
                .gt(
                    "created_at",
                    last_read_at
                )
                .neq(
                    "sender_id",
                    user_id
                )
                .eq(
                    "deleted",
                    False
                )
                .execute()
            )

            chat["unread_count"] = (
                unread.count or 0
            )

        else:

            chat["unread_count"] = 0

        # LAST MESSAGE

        last_message = (
            supabase
            .table("messages")
            .select(
                "content,created_at"
            )
            .eq(
                "chat_id",
                chat["id"]
            )
            .eq(
                "deleted",
                False
            )
            .order(
                "created_at",
                desc=True
            )
            .limit(1)
            .execute()
        )

        if last_message.data:

            chat["last_message"] = (
                last_message.data[0]["content"]
            )

            chat["last_message_time"] = (
                last_message.data[0]["created_at"]
            )

        else:

            chat["last_message"] = ""

            chat["last_message_time"] = None

        enriched_chats.append(chat)

    return enriched_chats