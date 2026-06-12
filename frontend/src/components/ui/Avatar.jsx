export default function Avatar({
  username
}) {

  const letter =
    username?.[0]?.toUpperCase()

  return (
    <div
      style={{
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        background: "#2563eb",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "bold"
      }}
    >
      {letter}
    </div>
  )
}