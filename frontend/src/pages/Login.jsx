import { useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../supabase/client"

export default function Login() {

  const [email, setEmail] =
    useState("")

  const [password, setPassword] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  async function login() {

    setLoading(true)

    const { error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      })

    setLoading(false)

    if (error) {

      alert(error.message)

      return
    }

    window.location.href = "/chats"
  }

  return (
  <div
    style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      // Upgraded to a soft, premium radial gradient background
      background: "radial-gradient(circle at top right, #f8fafc, #eff6ff)",
      fontFamily: "'Inter', system-ui, sans-serif"
    }}
  >
    <div
      style={{
        width: "400px",
        background: "rgba(255, 255, 255, 0.95)",
        padding: "40px",
        borderRadius: "20px",
        // Multi-layered sleek shadow for depth
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 0 40px rgba(37, 99, 235, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.7)",
        backdropFilter: "blur(8px)"
      }}
    >
      <h1
        style={{
          marginTop: 0,
          textAlign: "center",
          fontSize: "28px",
          fontWeight: "800",
          color: "#0f172a",
          letterSpacing: "-0.5px"
        }}
      >
        ChatNest
      </h1>

      <p
        style={{
          textAlign: "center",
          color: "#64748b",
          fontSize: "15px",
          marginBottom: "30px",
          fontWeight: "400"
        }}
      >
        Sign in to your account
      </p>

      <div style={{ marginBottom: "15px" }}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 16px",
            border: "1.5px solid #e2e8f0",
            borderRadius: "10px",
            boxSizing: "border-box",
            fontSize: "15px",
            color: "#1e293b",
            background: "#f8fafc",
            outline: "none",
            transition: "all 0.2s ease"
          }}
          // Dynamic styles can be handled via inline logic if required,
          // but this base styling natively supports a high-end clean look.
          onFocus={(e) => {
            e.target.style.borderColor = "#3b82f6";
            e.target.style.background = "#fff";
            e.target.style.boxShadow = "0 0 0 4px rgba(59, 130, 246, 0.1)";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#e2e8f0";
            e.target.style.background = "#f8fafc";
            e.target.style.boxShadow = "none";
          }}
        />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 16px",
            border: "1.5px solid #e2e8f0",
            borderRadius: "10px",
            boxSizing: "border-box",
            fontSize: "15px",
            color: "#1e293b",
            background: "#f8fafc",
            outline: "none",
            transition: "all 0.2s ease"
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "#3b82f6";
            e.target.style.background = "#fff";
            e.target.style.boxShadow = "0 0 0 4px rgba(59, 130, 246, 0.1)";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#e2e8f0";
            e.target.style.background = "#f8fafc";
            e.target.style.boxShadow = "none";
          }}
        />
      </div>

      <button
        onClick={login}
        disabled={loading}
        style={{
          width: "100%",
          padding: "12px",
          border: "none",
          borderRadius: "10px",
          // Premium indigo/blue solid shade
          background: loading ? "#93c5fd" : "#1e40af",
          color: "white",
          cursor: loading ? "not-allowed" : "pointer",
          fontWeight: "600",
          fontSize: "15px",
          letterSpacing: "0.2px",
          boxShadow: loading ? "none" : "0 4px 12px rgba(30, 64, 175, 0.2)",
          transition: "all 0.2s ease"
        }}
        onMouseEnter={(e) => {
          if (!loading) {
            e.target.style.background = "#1d4ed8";
            e.target.style.transform = "translateY(-1px)";
            e.target.style.boxShadow = "0 6px 20px rgba(30, 64, 175, 0.3)";
          }
        }}
        onMouseLeave={(e) => {
          if (!loading) {
            e.target.style.background = "#1e40af";
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "0 4px 12px rgba(30, 64, 175, 0.2)";
          }
        }}
      >
        {loading ? "Signing In..." : "Login"}
      </button>

      <p
        style={{
          textAlign: "center",
          marginTop: "15px",
          fontSize: "14px"
        }}
      >
        <Link
          to="/forgot-password"
          style={{
            color: "#2563eb",
            textDecoration: "none",
            fontWeight: "500",
            transition: "color 0.2s ease"
          }}
          onMouseEnter={(e) => e.target.style.color = "#1d4ed8"}
          onMouseLeave={(e) => e.target.style.color = "#2563eb"}
        >
          Forgot Password?
        </Link>
      </p>

      <p
        style={{
          marginTop: "20px",
          textAlign: "center",
          color: "#64748b",
          fontSize: "14px"
        }}
      >
        Don't have an account?{" "}
        <Link
          to="/register"
          style={{
            color: "#2563eb",
            textDecoration: "none",
            fontWeight: "600",
            transition: "color 0.2s ease"
          }}
          onMouseEnter={(e) => e.target.style.color = "#1d4ed8"}
          onMouseLeave={(e) => e.target.style.color = "#2563eb"}
        >
          Create Account
        </Link>
      </p>

    </div>
  </div>
)
}