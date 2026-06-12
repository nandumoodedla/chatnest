from fastapi import APIRouter
from app.websocket.manager import manager
from app.models.message import (
    SendMessageRequest,
    EditMessageRequest
)
from fastapi import Depends
from app.dependencies.auth import get_current_user

from app.services.message_service import (
    send_message,
    get_messages,
    edit_message,
    delete_message
)
from fastapi import Depends, HTTPException

from app.dependencies.auth import get_current_user

from app.services.authorization_service import (
    is_chat_member
)
router = APIRouter(
    prefix="/messages",
    tags=["Messages"]
)

from app.services.message_service import (
    send_message,
    get_messages,
    edit_message,
    delete_message,
    mark_message_read
)

@router.post("/")
def send_message_route(
    payload: SendMessageRequest,
    user = Depends(get_current_user)
):
    if not is_chat_member(
        payload.chat_id,
        user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )
    return send_message(
        payload.chat_id,
        user.id,
        payload.content
    )


@router.get("/{chat_id}")
def get_messages_route(
    chat_id: str,
    user=Depends(get_current_user)
):

    if not is_chat_member(
        chat_id,
        user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return get_messages(chat_id)

@router.put("/{message_id}")
async def edit_message_route(
    message_id: str,
    payload: EditMessageRequest
):

    message = edit_message(
        message_id,
        payload.content
    )

    if not message:
        raise HTTPException(
            status_code=404,
            detail="Message not found"
        )

    if "error" in message:
        raise HTTPException(
            status_code=400,
            detail=message["error"]
        )
    

    await manager.broadcast(
        message["chat_id"],
        {
            "type": "message_updated",
            "id": message["id"],
            "content": message["content"],
            "edited": True
        }
    )

    return message

@router.delete("/{message_id}")
async def delete_message_route(
    message_id: str
):

    message = delete_message(
        message_id
    )

    await manager.broadcast(
        message["chat_id"],
        {
            "type": "message_deleted",
            "id": message["id"]
        }
    )

    return message

@router.put(
    "/{message_id}/read"
)
async def mark_read_route(
    message_id: str
):

    message = mark_message_read(
        message_id
    )

    await manager.broadcast(
        message["chat_id"],
        {
            "type": "message_read",
            "id": message["id"],
            "read_at":
                message["read_at"]
        }
    )

    return message