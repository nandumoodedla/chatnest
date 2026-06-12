import { useEffect, useRef } from "react"
import { supabase } from "../supabase/client"

export default function useChatSocket(
  chatId,
  onMessage
) {

  const socketRef = useRef(null)

  useEffect(() => {

    let isMounted = true

    async function connect() {

      const {
        data: { session }
      } = await supabase.auth.getSession()

      if (!session || !isMounted) {
        return
      }

      const token = session.access_token

   
      const ws = new WebSocket(
        `${import.meta.env.VITE_WS_URL}/ws/${chatId}?token=${token}`
      )

      socketRef.current = ws

      ws.onopen = () => {

        console.log(
          "WebSocket connected"
        )
      }

      ws.onmessage = (event) => {

        const message = JSON.parse(
          event.data
        )

        console.log(
          "WS MESSAGE:",
          message
        )

        onMessage(message)
      }

      ws.onerror = (error) => {

        console.error(
          "WebSocket error:",
          error
        )
      }

      ws.onclose = () => {

        console.log(
          "WebSocket disconnected"
        )
      }
    }

    connect()

    return () => {

      isMounted = false

      if (socketRef.current) {

        socketRef.current.close()

        socketRef.current = null
      }
    }

  }, [chatId])

  return socketRef
}