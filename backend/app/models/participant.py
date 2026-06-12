from pydantic import BaseModel


class AddParticipantRequest(BaseModel):
    user_id: str