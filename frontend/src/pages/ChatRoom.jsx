import { useEffect, useState, useRef } from "react"

import api from "../api/api"
import useChatSocket from "../hooks/useChatSocket"
import { supabase } from "../supabase/client"

export default function ChatRoom({
  chatId
}) {
  const [chatInfo, setChatInfo] =
  useState(null)
  const [status, setStatus] =
  useState(null)

  const [messages, setMessages] = useState([])

  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(true)

  const [users, setUsers] = useState({})
  const [currentUser, setCurrentUser] = useState(null)
  const [typingUser, setTypingUser] = useState(null)

  const bottomRef = useRef(null)
  async function loadChatInfo() {

    const participants =
      await api.get(
        `/chats/${chatId}/participants`
      )

    const otherUser =
      participants.data.find(
        p =>
          p.id !== currentUser?.id
      )

    if (!otherUser) {
      return
    }

    setChatInfo(otherUser)

    const statusResponse =
      await api.get(
        `/users/${otherUser.id}/status`
      )

    setStatus(
      statusResponse.data
    )
  }
  async function loadMessages() {

    try {

      const response = await api.get(
        `/messages/${chatId}`
      )

      setMessages(response.data)

      if (currentUser) {

        response.data.forEach(
          async message => {

            if (
              message.sender_id !==
              currentUser.id &&
              !message.read_at
            ) {

              await api.put(
                `/messages/${message.id}/read`
              )
            }
          }
        )
      }

    } catch (error) {

      console.error(
        "Failed to load messages:",
        error
      )

    } finally {

      setLoading(false)
    }
  }

  async function loadUsers() {

    try {

      const profiles = await api.get(
        "/users/profiles"
      )

      const lookup = {}

      profiles.data.forEach(user => {
        lookup[user.id] = user.username
      })

      setUsers(lookup)

    } catch (error) {

      console.error(
        "Failed to load users:",
        error
      )
    }
  }

  async function loadCurrentUser() {

    const {
      data: { user }
    } = await supabase.auth.getUser()

    setCurrentUser(user)
  }

  useEffect(() => {

    loadMessages()
    loadUsers()
    loadCurrentUser()

  }, [chatId])

  useEffect(() => {

    if (
      !currentUser ||
      messages.length === 0
    ) {
      return
    }

    messages.forEach(
      async message => {

        if (
          message.sender_id !==
          currentUser.id &&
          !message.read_at
        ) {

          await api.put(
            `/messages/${message.id}/read`
          )
        }
      }
    )

  }, [
    currentUser,
    messages
  ])
  useEffect(() => {

    if (currentUser) {
      loadChatInfo()
    }

  }, [
    currentUser,
    chatId
  ])

  useEffect(() => {

    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    })

  }, [messages])

  const socketRef = useChatSocket(
    chatId,
    (message) => {

      if (
        message.type === "typing"
      ) {
        console.log(
          "Typing event:",
          message
        )
        console.log(
          "Typing User ID:",
          message.user_id
        )

        console.log(
          "Users Lookup:",
          users
        )

        if (
          message.user_id !==
          currentUser?.id
        ) {

          setTypingUser(
            message.username
          )

          setTimeout(() => {

            setTypingUser(null)

          }, 2000)
        }

        return
      }

      if (
        message.type ===
        "message_updated"
      ) {

        setMessages(prev =>
          prev.map(m =>
            m.id === message.id
              ? {
                  ...m,
                  content:
                    message.content,
                  edited: true
                }
              : m
          )
        )

        return
      }
      if (
        message.type ===
        "message_deleted"
      ) {

        setMessages(prev =>
          prev.map(m =>
            m.id === message.id
              ? {
                  ...m,
                  content:
                    "[deleted]",
                  deleted: true
                }
              : m
          )
        )

        return
      }
      if (
        message.type ===
        "message_read"
      ) {

        setMessages(prev =>
          prev.map(m =>
            m.id === message.id
              ? {
                  ...m,
                  read_at:
                    message.read_at
                }
              : m
          )
        )

        return
      }
      setMessages(prev => {

        const exists = prev.find(
          m => m.id === message.id
        )

        if (exists) {
          return prev
        }

        return [
          ...prev,
          message
        ]
      })
    }
  )
  async function editMessage(
    message
  ) {

    const newContent = prompt(
      "Edit message",
      message.content
    )

    if (!newContent) {
      return
    }

    await api.put(
      `/messages/${message.id}`,
      {
        content: newContent
      }
    )

    setMessages(prev =>
      prev.map(m =>
        m.id === message.id
          ? {
              ...m,
              content: newContent,
              edited: true
            }
          : m
      )
    )
  }

  async function deleteMessage(
    messageId
  ) {

    const confirmed =
      window.confirm(
        "Delete message?"
      )

    if (!confirmed) {
      return
    }

    await api.delete(
      `/messages/${messageId}`
    )

    setMessages(prev =>
      prev.map(m =>
        m.id === messageId
          ? {
              ...m,
              content: "[deleted]",
              deleted: true
            }
          : m
      )
    )
  }
  async function sendMessage() {

    if (!content.trim()) {
      return
    }

    if (
      !socketRef.current ||
      socketRef.current.readyState !== WebSocket.OPEN
    ) {
      console.error(
        "WebSocket not connected"
      )
      return
    }

    socketRef.current.send(
      JSON.stringify({
        content
      })
    )

    setContent("")
  }

  return (
  <div
    style={{
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "20px",
      height: "95vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Inter', system-ui, sans-serif"
    }}
  >
    {/* Header */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "16px",
        marginBottom: "16px",
        padding: "12px 16px",
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        border: "1px solid #0400ff",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 12px rgba(0, 0, 0, 0.03)"
      }}
    >
      <button
        onClick={() => window.history.back()}
        style={{
          background: "#ffffff",
          border: "none",
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
          color: "#334155",
          transition: "all 0.2s ease"
        }}
        onMouseEnter={(e) => {
          e.target.style.background = "#006eff";
          e.target.style.transform = "translateX(-2px)";
        }}
        onMouseLeave={(e) => {
          e.target.style.background = "#f1f5f9";
          e.target.style.transform = "translateX(0)";
        }}
      >
        ←
      </button>

      <div>
        <h2
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: "700",
            color: "#000000",
            letterSpacing: "-0.3px"
          }}
        >
          {chatInfo?.username || "Chat"}
        </h2>

        {status && (
          <div style={{ marginTop: "2px", display: "flex", alignItems: "center" }}>
            <span
              style={{
                fontSize: "12px",
                fontWeight: "600",
                color: status.is_online ? "#16803d" : "#64748b",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
            >
              <span style={{ fontSize: "6px" }}>{status.is_online ? "🟢" : "⚫"}</span>
              {status.is_online ? "Online" : "Offline"}
            </span>
          </div>
        )}
      </div>
    </div>

    {/* Messages Box */}
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        border: "1px solid #0022ff",
        borderRadius: "16px",
        padding: "24px",
        backgroundColor: "#f8fafc", // Upgraded to premium clean canvas backdrop
        boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.01)"
      }}
    >
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
          <p style={{ fontWeight: "500" }}>Loading conversations...</p>
        </div>
      ) : messages.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
          <p style={{ fontWeight: "500" }}>No messages yet</p>
        </div>
      ) : (
        messages.map(message => {
          const isMine = currentUser && message.sender_id === currentUser.id

          return (
            <div
              key={message.id}
              style={{
                display: "flex",
                justifyContent: isMine ? "flex-end" : "flex-start",
                marginBottom: "16px"
              }}
            >
              <div
                style={{
                  maxWidth: "65%", // Improved micro-typography bounding
                  padding: "12px 16px",
                  borderRadius: isMine ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  backgroundColor: isMine ? "#1e40af" : "#ffffff", // Dynamic on-brand message themes
                  color: isMine ? "#ffffff" : "#1e293b",
                  boxShadow: isMine 
                    ? "0 4px 12px rgba(30, 64, 175, 0.15)" 
                    : "0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.02)",
                  border: isMine ? "none" : "1px solid #e2e8f0"
                }}
              >
                {!isMine && (
                  <span
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#000000",
                      marginBottom: "4px"
                    }}
                  >
                    {users[message.sender_id] || message.sender_id}
                  </span>
                )}

                <p
                  style={{
                    marginTop: 0,
                    marginBottom: "4px",
                    fontSize: "15px",
                    lineHeight: "1.5",
                    wordBreak: "break-word"
                  }}
                >
                  {message.deleted ? (
                    <span style={{ fontStyle: "italic", opacity: 0.7 }}>[deleted]</span>
                  ) : (
                    message.content
                  )}
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: "6px",
                    opacity: 0.8
                  }}
                >
                  {message.edited && (
                    <small style={{ fontSize: "11px", fontStyle: "italic" }}>
                      (edited)
                    </small>
                  )}

                  <small style={{ fontSize: "11px", fontWeight: "500" }}>
                    {new Date(message.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </small>

                  {isMine && (
                    <span style={{ fontSize: "12px", marginLeft: "2px" }}>
                      {message.read_at ? "✓✓" : "✓"}
                    </span>
                  )}
                </div>

                {/* Sender Controls */}
                {isMine && !message.deleted && (
                  <div
                    style={{
                      marginTop: "8px",
                      paddingTop: "6px",
                      borderTop: "1px solid rgba(255, 255, 255, 0.15)",
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "14px"
                    }}
                  >
                    <button
                      onClick={() => editMessage(message)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "rgba(255, 255, 255, 0.9)",
                        fontSize: "12px",
                        fontWeight: "600",
                        cursor: "pointer",
                        padding: 0
                      }}
                      onMouseEnter={(e) => e.target.style.color = "#ffffff"}
                      onMouseLeave={(e) => e.target.style.color = "rgba(255,255,255,0.9)"}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteMessage(message.id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ffffff",
                        fontSize: "12px",
                        fontWeight: "600",
                        cursor: "pointer",
                        padding: 0
                      }}
                      onMouseEnter={(e) => e.target.style.color = "#ffffff"}
                      onMouseLeave={(e) => e.target.style.color = "#ffffff"}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })
      )}
      <div ref={bottomRef} />
    </div>

    {/* Typing Indication Bar */}
    {typingUser && (
      <div
        style={{
          padding: "8px 4px 0 4px",
          color: "#006aff",
          fontStyle: "italic",
          fontSize: "13px",
          display: "flex",
          alignItems: "center",
          gap: "6px"
        }}
      >
        <span style={{ display: "inline-flex", gap: "2px" }}>
          <span>•</span><span>•</span><span>•</span>
        </span>
        {typingUser} is typing...
      </div>
    )}

    {/* Text Input Box Container */}
    <div
      style={{
        display: "flex",
        gap: "12px",
        marginTop: "16px"
      }}
    >
      <input
        type="text"
        value={content}
        onChange={(e) => {
          setContent(e.target.value)
          if (
            socketRef.current &&
            socketRef.current.readyState === WebSocket.OPEN
          ) {
            socketRef.current.send(
              JSON.stringify({
                type: "typing"
              })
            )
          }
        }}
        placeholder="Type a message..."
        style={{
          flex: 1,
          padding: "14px 18px",
          border: "1.5px solid #006eff",
          borderRadius: "12px",
          fontSize: "15px",
          outline: "none",
          backgroundColor: "rgb(255, 255, 255)",
          color: "#1e293b",
          transition: "all 0.2s ease"
        }}
        onFocus={(e) => {
          e.target.style.borderColor = "#3b82f6";
          e.target.style.boxShadow = "0 0 0 4px rgba(59, 130, 246, 0.1)";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "#ffffff";
          e.target.style.boxShadow = "none";
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            sendMessage()
          }
        }}
      />

      <button
        onClick={sendMessage}
        style={{
          padding: "0 28px",
          border: "none",
          borderRadius: "12px",
          background: "#1e40af", // Matches core theme palette perfectly
          color: "white",
          fontWeight: "600",
          fontSize: "15px",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(30, 64, 175, 0.15)",
          transition: "all 0.2s ease"
        }}
        onMouseEnter={(e) => {
          e.target.style.background = "#1d4ed8";
          e.target.style.transform = "translateY(-1px)";
          e.target.style.boxShadow = "0 6px 16px rgba(30, 64, 175, 0.25)";
        }}
        onMouseLeave={(e) => {
          e.target.style.background = "#1e40af";
          e.target.style.transform = "translateY(0)";
          e.target.style.boxShadow = "0 4px 12px rgba(30, 64, 175, 0.15)";
        }}
      >
        Send
      </button>
    </div>
  </div>
)
}