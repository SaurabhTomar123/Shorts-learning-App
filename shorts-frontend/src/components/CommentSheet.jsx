import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector } from "react-redux";
import { videoAPI } from "../api";
import { uiTokens } from "../styles/tokens";

export default function CommentSheet({ videoId, onClose }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { isAuthenticated } = useSelector((s) => s.auth);

  useEffect(() => {
    if (!videoId) return;
    let cancelled = false;

    setLoading(true);
    setComments([]);
    setText("");

    videoAPI
      .getComments(videoId)
      .then((res) => {
        if (!cancelled) setComments(res.data.comments);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [videoId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await videoAPI.addComment(videoId, text.trim());
      setComments((prev) => [res.data.comment, ...prev]);
      setText("");
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {videoId && (
        <>
          <motion.div
            style={styles.overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            style={styles.sheet}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
          >
            <div style={styles.handle} />

            <div style={styles.header}>
              <span style={styles.title}>Discuss</span>
              <button style={styles.closeBtn} onClick={onClose}>X</button>
            </div>

            <div style={styles.list}>
              {loading && <p style={styles.muted}>Loading...</p>}
              {!loading && comments.length === 0 && (
                <p style={styles.muted}>No comments yet. Be the first!</p>
              )}
              {comments.map((c) => (
                <div key={c.id} style={styles.comment}>
                  <div style={styles.avatar}>{c.username?.[0]?.toUpperCase() || "?"}</div>
                  <div style={styles.commentBody}>
                    <span style={styles.username}>{c.username}</span>
                    <p style={styles.content}>{c.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {isAuthenticated ? (
              <form style={styles.inputRow} onSubmit={handleSubmit}>
                <input
                  style={styles.input}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Add a comment..."
                  maxLength={500}
                  autoFocus
                />
                <button style={styles.sendBtn} type="submit" disabled={submitting || !text.trim()}>
                  {submitting ? "..." : "Post"}
                </button>
              </form>
            ) : (
              <p style={{ ...styles.muted, padding: "1rem", textAlign: "center" }}>
                Sign in to comment
              </p>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(31,41,55,0.35)",
    zIndex: 40,
  },
  sheet: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    background: "var(--sheet-bg)",
    borderRadius: 0,
    borderTop: "1px solid var(--border)",
    maxHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: uiTokens.shadowSoft,
    overflow: "hidden",
  },
  handle: {
    width: 40,
    height: 4,
    background: "#b8d8ad",
    borderRadius: 2,
    margin: "12px auto 0",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.75rem 1.25rem",
    borderBottom: "1px solid var(--border)",
  },
  title: { fontWeight: 800, fontSize: "1rem", fontFamily: "var(--font-heading)" },
  closeBtn: { color: "var(--text-muted)", fontSize: "1rem" },
  list: {
    flex: 1,
    overflowY: "auto",
    padding: "0.75rem 1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  muted: { color: "var(--text-muted)", fontSize: "0.875rem" },
  comment: {
    display: "flex",
    gap: "0.75rem",
    alignItems: "flex-start",
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    background: "#e6f7df",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.85rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  commentBody: { display: "flex", flexDirection: "column", gap: 2 },
  username: { fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)" },
  content: { fontSize: "0.9rem", lineHeight: 1.4 },
  inputRow: {
    display: "flex",
    gap: "0.5rem",
    padding: "0.75rem 1.25rem",
    borderTop: "1px solid var(--border)",
  },
  input: {
    flex: 1,
    background: "#ffffff",
    border: "1px solid var(--border)",
    borderRadius: uiTokens.radiusPill,
    padding: "0.6rem 1rem",
    color: "var(--text)",
    fontSize: "0.9rem",
    outline: "none",
  },
  sendBtn: {
    background: "var(--accent)",
    color: "#ffffff",
    borderRadius: uiTokens.radiusPill,
    padding: "0.6rem 1.1rem",
    fontWeight: 600,
    fontSize: "0.875rem",
    opacity: 1,
    transition: "opacity 0.2s",
  },
};

