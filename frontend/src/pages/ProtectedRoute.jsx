import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api, { getAccessToken, setAccessToken } from "../api";

// Wraps routes that require login. On mount, if we don't already have an
// in-memory access token (e.g. user refreshed the page), it tries to silently
// exchange the httpOnly refresh cookie for a new one before deciding whether
// to render the protected page or bounce to /login.
export default function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const verify = async () => {
      if (getAccessToken()) {
        setAuthenticated(true);
        setChecking(false);
        return;
      }
      try {
        const { data } = await api.post("/refresh-token");
        setAccessToken(data.accessToken);
        setAuthenticated(true);
      } catch {
        setAuthenticated(false);
      } finally {
        setChecking(false);
      }
    };
    verify();
  }, []);

  if (checking) return <p style={{ textAlign: "center", marginTop: "60px" }}>Loading...</p>;
  return authenticated ? children : <Navigate to="/login" replace />;
}
