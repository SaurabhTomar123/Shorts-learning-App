import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadUser } from "./redux/slices/authSlice";
import FeedPage from "./pages/FeedPage";
import AuthPage from "./pages/AuthPage";

export default function App() {
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.auth);

  // Re-hydrate the session from localStorage token on every page load
  useEffect(() => {
    if (localStorage.getItem("token")) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  // Show nothing while we're verifying the stored token — avoids a flash of the login page
  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-muted)",
          fontSize: "0.875rem",
        }}
      >
        Loading…
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FeedPage />} />
        <Route path="/login" element={<AuthPage />} />
        {/* Catch-all — redirect unknown paths to feed */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
