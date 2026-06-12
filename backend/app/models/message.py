from pydantic import BaseModel

class SendMessageRequest(BaseModel):
    chat_id: str
    content: str

class EditMessageRequest(BaseModel):
    content: str