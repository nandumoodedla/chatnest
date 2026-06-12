import { useEffect, useState } from "react"
import { supabase } from "../supabase/client"
import api from "../api/api"
import { Link } from "react-router-dom"
import UserSearch from "../components/UserSearch"
import ChatList from "../components/ChatList"
export default function Chats() {

  const [user, setUser] = useState(null)
  const [chats, setChats] = useState([])

  async function loadChats() {

    const meResponse = await api.get(
      "/users/me"
    )

    setUser(meResponse.data)

    const chatsResponse = await api.get(
      `/users/${meResponse.data.id}/chats`
    )

    setChats(chatsResponse.data)
  }

  useEffect(() => {

    loadChats()

  }, [])

  async function createChat() {

    const title = prompt(
      "Enter chat title"
    )

    if (!title) return

    const {
      data: { user }
    } = await supabase.auth.getUser()

    await api.post(
      "/chats",
      {
        title,
        creator_id: user.id,
        is_group: false
      }
    )

    loadChats()
  }
  async function deleteChat(
    chatId
  ) {

    const confirmed =
      window.confirm(
        "Delete this chat?"
      )

    if (!confirmed) {
      return
    }

    await api.delete(
      `/chats/${chatId}`
    )

    setChats(prev =>
      prev.filter(
        chat => chat.id !== chatId
      )
    )
  }

  async function logout() {

    await supabase.auth.signOut()

    window.location.href = "/login"
  }

  return (
  <div
    style={{
      height: "100vh",
      width: "100vw",
      backgroundColor: "#ffffff", // Ultra-clean subtle premium grey-slate foundation
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      color: "#0f172a",
      margin: 0,
      padding: 0,
      overflow: "hidden"
    }}
  >
    {/* Outer Seamless Application Frame */}
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: "#ffffff",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
        overflow: "hidden"
      }}
    >
      {/* ========================================== */}
      {/* LEFT PANEL: Premium Sidebar Layout         */}
      {/* ========================================== */}
      <div
        style={{
          width: "32%",
          minWidth: "360px",
          maxWidth: "440px",
          backgroundColor: "#000000",
          borderRight: "1px solid #ff0000",
          display: "flex",
          flexDirection: "column",
          height: "100%"
        }}
      >
        {/* Profile / App Brand Header */}
        <div
          style={{
            height: "72px",
            backgroundColor: "#ffffff",
            padding: "0 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #f1f5f9",
            boxSizing: "border-box"
          }}
        >
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", overflow: "hidden" }}>
              {/* Premium Geometric Profile Badge */}
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "14px", // Modern rounded-squircle
                  backgroundColor: "#eff6ff",
                  border: "1px solid #dbeafe",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "700",
                  color: "#2563eb", // Signature Blue Accent
                  fontSize: "15px",
                  flexShrink: 0
                }}
              >
                {user.username ? user.username.charAt(0).toUpperCase() : "U"}
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: "15px",
                    fontWeight: "600",
                    color: "#0f172a",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    letterSpacing: "-0.01em"
                  }}
                >
                  @{user.username}
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b", display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ color: "#10b981", fontSize: "10px" }}>●</span> {user.email}
                </p>
              </div>
            </div>
          ) : (
            <h1 style={{ fontSize: "20px", margin: 0, color: "#0f172a", fontWeight: "800", letterSpacing: "-0.03em" }}>ChatNest</h1>
          )}

          {/* Action Row Hooks */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={createChat}
              style={{
                background: "#2563eb",
                border: "none",
                color: "#ffffff",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "600",
                padding: "8px 14px",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 4px 12px rgba(37, 99, 235, 0.15)",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#1d4ed8";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#2563eb";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <span>+</span> New Chat
            </button>
            
            <button
              onClick={logout}
              style={{
                background: "none",
                border: "none",
                color: "#94a3b8",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "500",
                padding: "8px",
                borderRadius: "8px",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = "#ef4444"}
              onMouseLeave={(e) => e.currentTarget.style.color = "#94a3b8"}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Search Input Container Box */}
        <div
          style={{
            padding: "16px 24px",
            backgroundColor: "#ffffff",
            borderBottom: "1px solid #f1f5f9",
            boxSizing: "border-box"
          }}
        >
          <div style={{ paddingBottom: "4px" }}>
            <p style={{ margin: "0 0 8px 0", fontSize: "12px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Search Directory
            </p>
            <UserSearch />
          </div>
        </div>

        {/* Conversation Streams Rollway */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            backgroundColor: "#ffffff"
          }}
        >
          <div style={{ padding: "12px 0" }}>
            <p style={{ margin: "0 24px 8px 24px", fontSize: "12px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Recent Channels
            </p>
            
            {chats.length === 0 ? (
              <div style={{ padding: "40px 24px", textAlign: "center" }}>
                <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "500", color: "#64748b" }}>No active rooms</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>Query users above to seed a thread</p>
              </div>
            ) : (
              <ChatList chats={chats} deleteChat={deleteChat} onSelectChat={setSelectedChat} />
            )}
          </div>
        </div>
      </div>

      {/* ========================================== */}
      {/* RIGHT PANEL: Focused Core Viewport Pane     */}
      {/* ========================================== */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#0080ff",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden"
        }}
      >
        {selectedChat ? (
          <ChatRoom chatId={selectedChat.id} />
        ) : (
          /* High-Luxury Brand Static Placeholder State */
          <div
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "#f8fafc",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              boxSizing: "border-box",
              padding: "40px"
            }}
          >
            {/* Soft Ambient Geometric Watermark Background Overlay */}
            <div 
              style={{
                position: "absolute",
                width: "400px",
                height: "400px",
                background: "radial-gradient(circle, rgba(37,99,235,0.03) 0%, rgba(255,255,255,0) 70%)",
                zIndex: 1
              }}
            />

            <div style={{ textAlign: "center", maxWidth: "420px", position: "relative", zIndex: 2 }}>
              <div 
                style={{ 
                  width: "64px", 
                  height: "64px", 
                  borderRadius: "20px", 
                  backgroundColor: "#ffffff", 
                  boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)",
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  fontSize: "24px",
                  margin: "0 auto 24px auto"
                }}
              >
                ✨
              </div>
              <h2
                style={{
                  fontSize: "24px",
                  fontWeight: "700",
                  color: "#0f172a",
                  margin: "0 0 8px 0",
                  letterSpacing: "-0.02em"
                }}
              >
                Welcome to ChatNest
              </h2>
              <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "22px", margin: 0 }}>
                Select a modern thread stream from the lateral layout view, or start a secure real-time system connection instance with a new user.
              </p>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: "40px",
                fontSize: "12px",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontWeight: "500",
                userSelect: "none"
              }}
            >
              🛡️ Verified end-to-end cloud environment
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
)
}