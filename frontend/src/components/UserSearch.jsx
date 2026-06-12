import { useState } from "react"
import api from "../api/api"

export default function UserSearch() {

  const [query, setQuery] =
    useState("")

  const [results, setResults] =
    useState([])

  async function searchUsers() {

    if (!query.trim()) {
      return
    }

    try {

      const response =
        await api.get(
          `/users/search?username=${query}`
        )

      setResults(
        response.data
      )

    } catch (error) {

      console.error(error)
    }
  }

  async function startChat(
    targetUserId
  ) {

    try {

      await api.post(
        "/chats/direct",
        {
          target_user_id:
            targetUserId
        }
      )

      /*
       Reload Messenger page
       so chats refresh immediately
      */

      window.location.href =
        "/chats"

    } catch (error) {

      console.error(error)

      alert(
        "Failed to create chat"
      )
    }
  }

  return (

    <div
      style={{
        padding: "15px"
      }}
    >

      <div
        style={{
          display: "flex",
          gap: "10px"
        }}
      >

        <input
          value={query}
          onChange={(e) =>
            setQuery(
              e.target.value
            )
          }
          placeholder="Search username"
          style={{
            flex: 1,
            padding: "10px",
            border:
              "1px solid #ddd",
            borderRadius: "8px"
          }}
        />

        <button
          onClick={searchUsers}
          style={{
            padding:
              "10px 15px",
            border: "none",
            borderRadius:
              "8px",
            background:
              "#2563eb",
            color: "white",
            cursor:
              "pointer"
          }}
        >
          Search
        </button>

      </div>

      <div
        style={{
          marginTop: "15px"
        }}
      >

        {results.map(user => (

          <div
            key={user.id}
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems:
                "center",
              border:
                "1px solid #e5e7eb",
              borderRadius:
                "10px",
              padding: "10px",
              marginBottom:
                "8px",
              background:
                "#fff"
            }}
          >

            <span>
              @{user.username}
            </span>

            <button
              onClick={() =>
                startChat(
                  user.id
                )
              }
              style={{
                border: "none",
                borderRadius:
                  "8px",
                background:
                  "#22c55e",
                color:
                  "white",
                padding:
                  "8px 12px",
                cursor:
                  "pointer"
              }}
            >
              Message
            </button>

          </div>

        ))}

      </div>

    </div>
  )
}