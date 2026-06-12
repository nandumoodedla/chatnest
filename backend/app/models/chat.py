from pydantic import BaseModel


class CreateChatRequest(BaseModel):
    title: str
    creator_id: str
    is_group: bool = False


class DirectChatRequest(BaseModel):
    target_user_id: str