import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { loginUser, registerUser, clearError } from "../redux/slices/authSlice";
import { uiTokens } from "../styles/tokens";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((s) => s.auth);

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    dispatch(clearError());
  }, [mode, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === "login") {
      dispatch(loginUser({ email: form.email, password: form.password }));
    } else {
      dispatch(registerUser(form));
    }
  };

  const switchMode = () => setMode((m) => (m === "login" ? "register" : "login"));

  return (
    <div style={styles.page}>
      <motion.div
        style={styles.card}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <div style={styles.brand}>
          <span style={styles.logo}>LEARN</span>
          <h1 style={styles.appName}>Daily Lesson Shorts</h1>
        </div>

        <p style={styles.subtitle}>
          {mode === "login" ? "Welcome back" : "Create your account"}
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <AnimatePresence>
            {mode === "register" && (
              <motion.div
                key="username"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <input
                  style={styles.input}
                  type="text"
                  placeholder="Username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  minLength={3}
                  maxLength={50}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <input
            style={styles.input}
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            minLength={8}
          />

          {error && (
            <motion.p
              style={styles.error}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {error}
            </motion.p>
          )}

          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <p style={styles.switchText}>
          {mode === "login" ? "Do not have an account?" : "Already have an account?"}{" "}
          <button style={styles.switchBtn} onClick={switchMode}>
            {mode === "login" ? "Register" : "Sign in"}
          </button>
        </p>
      </motion.div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1rem",
    background: "linear-gradient(135deg, #f7fff5 0%, #e8f9ef 100%)",
  },
  card: {
    width: "100%",
    maxWidth: 390,
    background: "var(--surface)",
    borderRadius: uiTokens.radiusLg,
    border: "1px solid var(--border)",
    padding: "2.4rem 2rem",
    boxShadow: uiTokens.shadowSoft,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
    marginBottom: "0.6rem",
  },
  logo: {
    fontSize: "0.76rem",
    fontWeight: 800,
    letterSpacing: "0.05em",
    color: "var(--accent)",
    background: "#e8f9df",
    padding: "0.35rem 0.62rem",
    borderRadius: uiTokens.radiusPill,
    fontFamily: "var(--font-heading)",
  },
  appName: {
    fontSize: "1.25rem",
    fontWeight: 800,
    fontFamily: "var(--font-heading)",
    letterSpacing: "-0.01em",
  },
  subtitle: {
    color: "var(--text-muted)",
    fontSize: "0.92rem",
    marginBottom: "1.6rem",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  input: {
    width: "100%",
    padding: "0.75rem 1rem",
    background: "#ffffff",
    border: "1px solid var(--border)",
    borderRadius: uiTokens.radiusMd,
    color: "var(--text)",
    fontSize: "0.95rem",
    outline: "none",
    transition: "border-color 0.2s",
  },
  error: {
    color: "var(--accent-coral)",
    fontSize: "0.85rem",
    padding: "0.5rem 0",
  },
  btn: {
    padding: "0.82rem",
    background: "var(--accent)",
    color: "#ffffff",
    borderRadius: uiTokens.radiusMd,
    fontWeight: 700,
    fontSize: "0.95rem",
    marginTop: "0.25rem",
    transition: "opacity 0.2s",
    opacity: 1,
  },
  switchText: {
    marginTop: "1.2rem",
    textAlign: "center",
    color: "var(--text-muted)",
    fontSize: "0.875rem",
  },
  switchBtn: {
    color: "var(--text)",
    fontWeight: 700,
    textDecoration: "underline",
  },
};

