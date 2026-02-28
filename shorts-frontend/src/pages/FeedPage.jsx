import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchVideos, resetUserVideoState } from "../redux/slices/videosSlice";
import { logout } from "../redux/slices/authSlice";
import VideoCard from "../components/VideoCard";
import CommentSheet from "../components/CommentSheet";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { uiTokens } from "../styles/tokens";

export default function FeedPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error } = useSelector((s) => s.videos);
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [activeComment, setActiveComment] = useState(null);

  useEffect(() => {
    dispatch(fetchVideos());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(resetUserVideoState());
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <motion.div
          style={styles.spinner}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.center}>
        <p style={{ color: "var(--accent-coral)" }}>{error}</p>
        <button style={styles.retryBtn} onClick={() => dispatch(fetchVideos())}>
          Retry
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div style={styles.center}>
        <p style={{ color: "var(--text-muted)" }}>No lessons yet.</p>
      </div>
    );
  }

  return (
    <>
      <div style={styles.nav}>
        <span style={styles.navBrand}>Daily Lesson Shorts</span>
        <div style={styles.navRight}>
          {isAuthenticated ? (
            <>
              <span style={styles.navUser}>@{user?.username}</span>
              <button style={styles.navBtn} onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <button style={styles.navBtn} onClick={() => navigate("/login")}>
              Sign in
            </button>
          )}
        </div>
      </div>

      <div style={styles.feed}>
        {items.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            shouldAutoplayOnMount={index === 0}
            onCommentOpen={(id) => setActiveComment(id)}
          />
        ))}
      </div>

      <CommentSheet
        videoId={activeComment}
        onClose={() => setActiveComment(null)}
      />
    </>
  );
}

const styles = {
  center: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "1rem",
  },
  spinner: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "3px solid #cde8c4",
    borderTopColor: "var(--accent)",
  },
  retryBtn: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: uiTokens.radiusMd,
    padding: "0.5rem 1.25rem",
    color: "var(--text)",
    fontSize: "0.875rem",
    boxShadow: uiTokens.shadowSoft,
  },
  nav: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.75rem 1.25rem",
    background: "linear-gradient(to bottom, rgba(247,255,245,0.95) 0%, rgba(247,255,245,0.2) 100%)",
    pointerEvents: "none",
  },
  navBrand: {
    fontWeight: 800,
    fontSize: "1.1rem",
    fontFamily: "var(--font-heading)",
    letterSpacing: "-0.01em",
    pointerEvents: "all",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    pointerEvents: "all",
  },
  navUser: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
  },
  navBtn: {
    background: uiTokens.glassBg,
    color: "var(--text)",
    boxShadow: uiTokens.shadowSoft,
    border: uiTokens.glassBorder,
    borderRadius: uiTokens.radiusPill,
    padding: "0.35rem 0.9rem",
    fontSize: "0.8rem",
    fontWeight: 700,
  },
  feed: {
    height: "100svh",
    overflowY: "scroll",
    scrollSnapType: "y mandatory",
    scrollBehavior: "smooth",
  },
};

