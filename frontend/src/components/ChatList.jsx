import ChatCard from "./ChatCard"

export default function ChatList({
  chats,
  onSelectChat,
  deleteChat
}) {

  return (

    <div
      style={{
        padding: "12px"
      }}
    >

      {
        chats.map(chat => (

          <ChatCard
            key={chat.id}
            chat={chat}
            deleteChat={deleteChat}
            onClick={() =>
              onSelectChat?.(chat)
            }
          />

        ))
      }

    </div>

  )
}