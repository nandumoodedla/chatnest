export default function ChatSidebar({
  chats,
  selectedChatId,
  onSelectChat
}) {

  return (
    <div
      style={{
        width: "250px",
        borderRight: "1px solid #ddd",
        padding: "10px"
      }}
    >
      <h2>Chats</h2>

      {chats.map(chat => (

        <div
          key={chat.id}
          onClick={() => onSelectChat(chat)}
          style={{
            padding: "10px",
            cursor: "pointer",
            backgroundColor:
              selectedChatId === chat.id
                ? "#e5e7eb"
                : "white"
          }}
        >
          {chat.title}
        </div>

      ))}
    </div>
  )
}