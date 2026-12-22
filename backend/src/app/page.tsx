export default function BackendHome() {
  return (
    <main style={{ maxWidth: 640, margin: "80px auto", padding: 32, background: "#fff", borderRadius: 16, border: "1px solid #eee8e0" }}>
      <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.18em", color: "#b77d37", textTransform: "uppercase" }}>
        Coorg To Door
      </p>
      <h1 style={{ margin: "8px 0 12px", fontSize: 28 }}>Shared Backend API Service</h1>
      <p style={{ color: "#79736d", lineHeight: 1.6 }}>
        This service powers both the <strong>Customer Storefront</strong> (port 3000) and the{" "}
        <strong>Admin Dashboard</strong> (port 3001) using a single shared database.
      </p>
      <p style={{ marginTop: 20, fontSize: 13 }}>
        Health check: <a href="/api/health" style={{ color: "#56371f", fontWeight: 600 }}>/api/health</a>
      </p>
    </main>
  );
}
