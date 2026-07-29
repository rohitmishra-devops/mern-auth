import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { setAccessToken } from "../api";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get("/dashboard");
        setUser(data.user);
      } catch (err) {
        setError("Session expired. Please log in again.");
        setTimeout(() => navigate("/login"), 1500);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [navigate]);

  const handleLogout = async () => {
    await api.post("/logout");
    setAccessToken(null);
    navigate("/login");
  };

  if (loading) return <p style={{ textAlign: "center", marginTop: "60px" }}>Loading...</p>;

  return (
    <div style={styles.container}>
      {error && <p style={styles.error}>{error}</p>}
      {user && (
        <>
          <h2>Welcome, {user.name} 👋</h2>
          <p>Email: {user.email}</p>
          <p style={styles.note}>
            This is a dummy dashboard reached via a protected route — it only loaded
            because your access token was verified by the backend.
          </p>
          <button style={styles.button} onClick={handleLogout}>
            Log out
          </button>
        </>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: "480px", margin: "60px auto", textAlign: "center" },
  button: {
    padding: "10px 20px",
    fontSize: "14px",
    background: "#111",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "16px",
  },
  error: { color: "red" },
  note: { fontSize: "13px", color: "#666", marginTop: "12px" },
};
