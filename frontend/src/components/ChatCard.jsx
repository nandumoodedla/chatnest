export default function ChatCard({
  chat,
  deleteChat,
  onClick
}) {

  console.log(
    "CHAT:",
    chat.title,
    "DELETECHAT:",
    deleteChat,
    typeof deleteChat
  )

  return (

    <div
      onClick={onClick}
      style={{
        background: "#fff",
        borderRadius: "16px",
        padding: "18px",
        marginBottom: "12px",
        border: "1px solid #e5e7eb",
        cursor: "pointer",
        transition: "0.2s"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background =
          "#f8fafc"

        e.currentTarget.style.transform =
          "translateY(-2px)"

        e.currentTarget.style.boxShadow =
          "0 10px 25px rgba(0,0,0,0.08)"
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background =
          "#fff"

        e.currentTarget.style.transform =
          "translateY(0)"

        e.currentTarget.style.boxShadow =
          "none"
      }}
    >

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >

        <div>

          <h3
            style={{
              margin: 0,
              fontSize: "16px"
            }}
          >
            {chat.title}
          </h3>

        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}
        >

          {
            chat.unread_count > 0 && (
              <div
                style={{
                  background: "#2563eb",
                  color: "white",
                  borderRadius: "999px",
                  minWidth: "22px",
                  height: "22px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: "bold"
                }}
              >
                {chat.unread_count}
              </div>
            )
          }

          {
            chat.is_online && (
              <span>
                🟢
              </span>
            )
          }

          <button
            onClick={(e) => {

              e.stopPropagation()
              e.preventDefault()

              deleteChat(chat.id)

            }}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: "16px"
            }}
          >
            🗑️
          </button>

        </div>

      </div>

      <p
        style={{
          color: "#6b7280",
          marginTop: "10px",
          marginBottom: "6px"
        }}
      >
        {
          chat.last_message ||
          "No messages"
        }
      </p>

      <small
        style={{
          color: "#9ca3af"
        }}
      >
        {
          chat.last_message_time
            ? new Date(
                chat.last_message_time
              ).toLocaleTimeString(
                [],
                {
                  hour: "2-digit",
                  minute: "2-digit"
                }
              )
            : ""
        }
      </small>

    </div>
  )
}