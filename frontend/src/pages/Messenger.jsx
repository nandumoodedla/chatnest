import { useEffect, useState } from "react"

import api from "../api/api"
import { supabase } from "../supabase/client"

import ChatList from "../components/ChatList"
import ChatRoom from "./ChatRoom"
import UserSearch from "../components/UserSearch"

export default function Messenger() {

  const [user, setUser] =
    useState(null)

  const [chats, setChats] =
    useState([])

  const [
    selectedChat,
    setSelectedChat
  ] = useState(null)

  async function loadChats() {

    try {

      const meResponse =
        await api.get(
          "/users/me"
        )

      setUser(
        meResponse.data
      )

      const chatsResponse =
        await api.get(
          `/users/${meResponse.data.id}/chats`
        )

      setChats(
        chatsResponse.data
      )

      if (
        chatsResponse.data.length > 0
      ) {

        setSelectedChat(
          chatsResponse.data[0]
        )
      }

    } catch (error) {

      console.error(
        error
      )
    }
  }

  useEffect(() => {

    loadChats()

  }, [])

  async function logout() {

    await supabase.auth.signOut()

    window.location.href =
      "/login"
  }

  async function createChat() {

    const title = prompt(
      "Enter chat title"
    )

    if (!title) {
      return
    }

    const {
      data: { user }
    } =
      await supabase.auth.getUser()

    await api.post(
      "/chats",
      {
        title,
        creator_id:
          user.id,
        is_group: false
      }
    )

    loadChats()
  }
  async function deleteChat(chatId) {

    const confirmed =
      window.confirm(
        "Delete this chat?"
      )

    if (!confirmed) {
      return
    }

    try {

      await api.delete(
        `/chats/${chatId}`
      )

      setChats(prev =>
        prev.filter(
          chat =>
            chat.id !== chatId
        )
      )

      if (
        selectedChat?.id === chatId
      ) {
        setSelectedChat(null)
      }

    } catch (error) {

      console.error(error)

    }
  }

  return (

    <div
      style={{
        height: "100vh",
        display: "flex",
        background:
          "#ffffff"
      }}
    >

      {/* SIDEBAR */}

      <div
        style={{
          width: "380px",
          borderRight:
            "1px solid #000000",
          background:
            "white",
          display: "flex",
          flexDirection:
            "column"
        }}
      >

        {/* USER */}

        <div
          style={{
            padding: "20px",
            borderBottom:
              "1px solid #000000"
          }}
        >

          <h2
            style={{
              margin: 0
            }}
          >
            ChatNest
          </h2>

          {
            user && (
              <>
                <p
                  style={{
                    marginTop:
                      "10px",
                    marginBottom:
                      "5px",
                    color:
                      "#666"
                  }}
                >
                  {user.email}
                </p>

                <p
                  style={{
                    margin: 0,
                    fontWeight:
                      "600"
                  }}
                >
                  @{user.username}
                </p>

                <div
                  style={{
                    marginTop:
                      "6px",
                    color:
                      "#22c55e",
                    fontSize:
                      "14px"
                  }}
                >
                  🟢 Online
                </div>
              </>
            )
          }

          <button
            onClick={
              logout
            }
            style={{
              marginTop:
                "15px",
              width:
                "100%",
              padding:
                "10px",
              border:
                "none",
              borderRadius:
                "10px",
              background:
                "#ef4444",
              color:
                "white",
              cursor:
                "pointer"
            }}
          >
            Logout
          </button>

        </div>

        {/* SEARCH */}

        <div
          style={{
            padding: "1px",
            borderBottom:
              "1px solid #eee"
          }}
        >

          <UserSearch />

        </div>

        {/* NEW CHAT */}

        <div
          style={{
            padding: "1px",
            borderBottom:
              "1px solid #eee"
          }}
        >

        </div>

        {/* CHAT LIST */}

        <div
          style={{
            flex: 1,
            overflowY:
              "auto"
          }}
        >

          
          <ChatList
            chats={chats}
            onSelectChat={
              setSelectedChat
            }
            deleteChat={
              deleteChat
            }
          />

        </div>

      </div>

      {/* CHAT WINDOW */}

      <div
        style={{
          flex: 1,
          overflow:
            "hidden"
        }}
      >

        {
          selectedChat ? (

            <ChatRoom
              chatId={
                selectedChat.id
              }
            />

          ) : (

            <div
              style={{
                height:
                  "100%",
                display:
                  "flex",
                justifyContent:
                  "center",
                alignItems:
                  "center"
              }}
            >
              <h2>
                Select a chat
              </h2>
            </div>

          )
        }

      </div>

    </div>
  )
}