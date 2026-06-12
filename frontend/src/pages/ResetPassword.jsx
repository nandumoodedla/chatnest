import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../supabase/client"

export default function ResetPassword() {

  const navigate =
    useNavigate()

  const [password, setPassword] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  async function updatePassword() {

    if (!password) {
      alert(
        "Enter new password"
      )
      return
    }

    setLoading(true)

    const { error } =
      await supabase.auth.updateUser({
        password
      })

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    alert(
      "Password updated successfully"
    )

    navigate("/login")
  }

  return (
  <div
    style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      // Matching premium radial gradient background
      background: "radial-gradient(circle at top right, #f8fafc, #eff6ff)",
      fontFamily: "'Inter', system-ui, sans-serif"
    }}
  >
    <div
      style={{
        width: "420px",
        background: "rgba(255, 255, 255, 0.95)",
        padding: "30px",
        borderRadius: "16px",
        // Multi-layered sleek shadow depth shifted to matching blue accents
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 0 40px rgba(37, 99, 235, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.7)",
        backdropFilter: "blur(8px)"
      }}
    >
      <h1
        style={{
          marginTop: 0,
          textAlign: "center",
          fontSize: "26px",
          fontWeight: "800",
          color: "#0f172a",
          letterSpacing: "-0.5px"
        }}
      >
        Reset Password
      </h1>

      <div style={{ marginTop: "20px" }}>
        <input
          type="password"
          placeholder="New Password"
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
            // Updated focus to match blue brand alignment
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
        onClick={updatePassword}
        disabled={loading}
        style={{
          width: "100%",
          marginTop: "20px",
          padding: "12px",
          border: "none",
          borderRadius: "10px",
          // Updated to premium blue core ecosystem palette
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
        {loading ? "Updating..." : "Update Password"}
      </button>

    </div>
  </div>
)
}