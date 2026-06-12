import { useState } from "react"
import { supabase } from "../supabase/client"
import { Link } from "react-router-dom"

export default function ForgotPassword() {

  const [email, setEmail] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  async function sendResetLink() {

    if (!email) {
      alert("Enter email")
      return
    }

    setLoading(true)

    const { error } =
      await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo:
            `${window.location.origin}/reset-password`
        }
      )

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    alert(
      "Password reset email sent"
    )
  }

  return (

    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f7fb"
      }}
    >

      <div
        style={{
          width: "420px",
          background: "white",
          padding: "30px",
          borderRadius: "16px",
          boxShadow:
            "0 10px 30px rgba(0,0,0,0.08)"
        }}
      >

        <h1>
          Forgot Password
        </h1>

        <p
          style={{
            color: "#666"
          }}
        >
          Enter your email and we'll
          send a reset link.
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(
              e.target.value
            )
          }
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "15px",
            border:
              "1px solid #ddd",
            borderRadius: "10px"
          }}
        />

        <button
          onClick={sendResetLink}
          style={{
            width: "100%",
            marginTop: "20px",
            padding: "12px",
            border: "none",
            borderRadius: "10px",
            background:
              "#2563eb",
            color: "white",
            cursor: "pointer"
          }}
        >
          {
            loading
              ? "Sending..."
              : "Send Reset Link"
          }
        </button>

        <p
          style={{
            marginTop: "20px",
            textAlign: "center"
          }}
        >
          <Link to="/login">
            Back to Login
          </Link>
        </p>

      </div>

    </div>
  )
}