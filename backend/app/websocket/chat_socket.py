from fastapi import APIRouter
from fastapi import WebSocket
from fastapi import WebSocketDisconnect
from app.supabase_client import supabase
from app.websocket.manager import manager
from app.websocket.auth import get_user_from_token

from app.services.message_service import create_message
from app.services.authorization_service import is_chat_member
from app.services.presence_service import (
    set_user_online,
    set_user_offline
)

router = APIRouter()


@router.websocket("/ws/{chat_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    chat_id: str
):

    token = websocket.query_params.get(
        "token"
    )

    if not token:

        print("NO TOKEN")

        await websocket.close(
            code=1008
        )

        return

    try:

        user = get_user_from_token(
            token
        )

    except Exception as e:

        print("JWT ERROR:", e)

        await websocket.close(
            code=1008
        )

        return

    member = is_chat_member(
        chat_id,
        user.id
    )

    if not member:

        print("MEMBERSHIP FAILED")

        await websocket.close(
            code=1008
        )

        return

    set_user_online(
        user.id
    )

    print(
        f"ONLINE: {user.id}"
    )

    await manager.connect(
        chat_id,
        user.id,
        websocket
    )

    try:

        while True:

            data = await websocket.receive_json()

            print(
                "RECEIVED:",
                data
            )

            # Typing event
            if data.get("type") == "typing":

                profile = (
                    supabase
                    .table("profiles")
                    .select("username")
                    .eq("id", user.id)
                    .single()
                    .execute()
                )

                await manager.broadcast(
                    chat_id,
                    {
                        "type": "typing",
                        "user_id": user.id,
                        "username": profile.data["username"]
                    }
                )

                continue

            # Message event
            if "content" not in data:

                await websocket.send_json({
                    "error": "content required"
                })

                continue

            message = create_message(
                chat_id=chat_id,
                sender_id=user.id,
                content=data["content"]
            )

            print(
                "CREATED:",
                message
            )

            await manager.broadcast(
                chat_id,
                message
            )

            print(
                "BROADCASTED"
            )

    except WebSocketDisconnect:

        print(
            "DISCONNECTED"
        )

        manager.disconnect(
            chat_id,
            user.id,
            websocket
        )

        set_user_offline(
            user.id
        )

        print(
            f"OFFLINE: {user.id}"
        )