from fastapi import WebSocket


class ConnectionManager:

    def __init__(self):

        # chat_id -> list[WebSocket]
        self.active_connections = {}

        # user_id -> WebSocket
        self.active_users = {}

        # user_id -> chat_id
        self.user_chat_map = {}

    async def connect(
        self,
        chat_id: str,
        user_id: str,
        websocket: WebSocket
    ):

        await websocket.accept()

        if chat_id not in self.active_connections:
            self.active_connections[chat_id] = []

        self.active_connections[chat_id].append(
            websocket
        )

        self.active_users[user_id] = websocket

        self.user_chat_map[user_id] = chat_id

    def disconnect(
        self,
        chat_id: str,
        user_id: str,
        websocket: WebSocket
    ):

        if (
            chat_id in self.active_connections
            and websocket in self.active_connections[chat_id]
        ):
            self.active_connections[chat_id].remove(
                websocket
            )

        if user_id in self.active_users:
            del self.active_users[user_id]

        if user_id in self.user_chat_map:
            del self.user_chat_map[user_id]

        # Cleanup empty chat rooms
        if (
            chat_id in self.active_connections
            and len(self.active_connections[chat_id]) == 0
        ):
            del self.active_connections[chat_id]

    async def broadcast(
        self,
        chat_id: str,
        message: dict
    ):

        for connection in self.active_connections.get(
            chat_id,
            []
        ):

            await connection.send_json(
                message
            )

    def is_user_online(
        self,
        user_id: str
    ) -> bool:

        return user_id in self.active_users

    def get_online_users(self):

        return list(
            self.active_users.keys()
        )

    def get_user_chat(
        self,
        user_id: str
    ):

        return self.user_chat_map.get(
            user_id
        )


manager = ConnectionManager()