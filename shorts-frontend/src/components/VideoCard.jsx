import { useRef, useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import useInView from "../hooks/useInView";
import { optimisticLike, revertLike, toggleBookmarkLocal } from "../redux/slices/videosSlice";
import { videoAPI } from "../api";
import { attemptVideoPlay } from "../utils/playbackPolicy";
import { uiTokens } from "../styles/tokens";

const VIDEO_LAYOUT_MODE = "contained"; // set to "fullscreen" to restore older full-screen mode

const CATEGORY_COLORS = {
  grammar: "#1CB0F6",
  vocabulary: "#58CC02",
  stories: "#8A63D2",
  speaking: "#FF9600",
};

function getCategoryColor(category) {
  if (!category) return "#58CC02";
  const key = String(category).trim().toLowerCase();
  return CATEGORY_COLORS[key] || "#58CC02";
}

export default function VideoCard({ video, onCommentOpen, shouldAutoplayOnMount = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [containerRef, isInView] = useInView(0.55);
  const [muted, setMuted] = useState(false);
  const [clickIcon, setClickIcon] = useState(null);
  const clickIconTimer = useRef(null);

  const { likedIds, bookmarkedIds } = useSelector((s) => s.videos);
  const { isAuthenticated } = useSelector((s) => s.auth);
  const isContainedLayout = VIDEO_LAYOUT_MODE === "contained";

  const isLiked = likedIds.includes(video.id);
  const isBookmarked = bookmarkedIds.includes(video.id);
  const categoryColor = getCategoryColor(video.category);
  const videoSrc = video.video_url
    || (/^https?:\/\//i.test(video.file_path || "")
      ? video.file_path
      : `/uploads/${video.file_path}`);

  const attemptPlay = useCallback(async (el) => {
    await attemptVideoPlay(el, { fallbackToMuted: false });
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isInView) attemptPlay(el);
    else el.pause();
  }, [attemptPlay, isInView]);

  useEffect(() => {
    if (!shouldAutoplayOnMount) return;
    const el = videoRef.current;
    if (!el) return;
    attemptPlay(el);
  }, [attemptPlay, shouldAutoplayOnMount]);

  useEffect(() => () => clearTimeout(clickIconTimer.current), []);

  const handleVideoClick = () => {
    const el = videoRef.current;
    if (!el) return;

    if (el.paused) {
      el.play().catch(() => {});
      setClickIcon("play");
    } else {
      el.pause();
      setClickIcon("pause");
    }

    clearTimeout(clickIconTimer.current);
    clickIconTimer.current = setTimeout(() => setClickIcon(null), 900);
  };

  const handleLike = async () => {
    if (!isAuthenticated) return navigate("/login");
    const originalCount = video.like_count;
    dispatch(optimisticLike({ videoId: video.id }));
    try {
      await videoAPI.like(video.id);
    } catch {
      dispatch(revertLike({ videoId: video.id, originalCount }));
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) return navigate("/login");
    dispatch(toggleBookmarkLocal({ videoId: video.id }));
    try {
      await videoAPI.bookmark(video.id);
    } catch {
      dispatch(toggleBookmarkLocal({ videoId: video.id }));
    }
  };

  const handleComment = () => {
    if (!isAuthenticated) return navigate("/login");
    onCommentOpen(video.id);
  };

  return (
    <div ref={containerRef} style={styles.container}>
      <div
        style={{
          ...styles.frame,
          ...(isContainedLayout ? styles.frameContained : styles.frameFullscreen),
        }}
      >
        <video
          ref={videoRef}
          src={videoSrc}
          style={{
            ...styles.video,
            ...(isContainedLayout ? styles.videoContained : styles.videoFullscreen),
          }}
          autoPlay
          loop
          muted={muted}
          playsInline
          preload="metadata"
          onClick={handleVideoClick}
        />

        {clickIcon && (
          <motion.div
            style={styles.clickBadge}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {clickIcon === "play" ? "PLAY" : "PAUSE"}
          </motion.div>
        )}

        <div style={styles.scrim} />

        <div style={styles.info}>
          <p style={styles.username}>@{video.username}</p>
          <p style={styles.title}>{video.title}</p>
          {video.description && <p style={styles.description}>{video.description}</p>}
          {video.category && (
            <span style={{ ...styles.category, borderColor: categoryColor }}>
              <span style={{ ...styles.categoryDot, background: categoryColor }} />
              {video.category}
            </span>
          )}
        </div>

        <div style={styles.actions}>
          <ActionBtn
            icon={isLiked ? "❤️" : "🤍"}
            label={video.like_count}
            onClick={handleLike}
            active={isLiked}
          />
          <ActionBtn icon="💬" label="Discuss" onClick={handleComment} />
          <ActionBtn
            icon={isBookmarked ? "🔖" : "📌"}
            label="Save"
            onClick={handleBookmark}
            active={isBookmarked}
          />
          <ActionBtn
            icon={muted ? "🔇" : "🔊"}
            label={muted ? "Unmute" : "Mute"}
            onClick={() => setMuted((m) => !m)}
          />
        </div>
      </div>
    </div>
  );
}

function ActionBtn({ icon, label, onClick, active }) {
  return (
    <motion.button
      style={{ ...styles.actionBtn, ...(active ? styles.actionBtnActive : {}) }}
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 500, damping: 14 }}
    >
      <span style={styles.actionIcon}>{icon}</span>
      <span style={styles.actionLabel}>{label}</span>
    </motion.button>
  );
}

const styles = {
  container: {
    position: "relative",
    width: "100%",
    height: "100svh",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    scrollSnapAlign: "start",
    background: "linear-gradient(180deg, #f7fff5 0%, #e7f8f0 100%)",
  },
  frame: {
    position: "relative",
    overflow: "hidden",
    background: "#0f172a",
  },
  frameFullscreen: {
    width: "100%",
    height: "100%",
    borderRadius: 0,
  },
  frameContained: {
    width: "min(100%, 430px)",
    aspectRatio: "9 / 16",
    maxHeight: "92svh",
    borderRadius: uiTokens.radiusLg + 6,
    boxShadow: uiTokens.shadowCard,
  },
  video: {
    width: "100%",
    height: "100%",
    background: "#0f172a",
    cursor: "pointer",
  },
  videoFullscreen: { objectFit: "cover" },
  videoContained: { objectFit: "contain" },
  clickBadge: {
    position: "absolute",
    inset: 0,
    width: "max-content",
    height: "max-content",
    margin: "auto",
    fontSize: "0.85rem",
    letterSpacing: "0.06em",
    fontWeight: 800,
    background: "rgba(255,255,255,0.92)",
    color: "#1f2937",
    borderRadius: uiTokens.radiusPill,
    padding: "0.5rem 0.9rem",
    border: "1px solid rgba(88, 204, 2, 0.35)",
    pointerEvents: "none",
    zIndex: 5,
    fontFamily: "var(--font-heading)",
  },
  scrim: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(to top, rgba(0,0,0,0.68) 0%, transparent 55%, transparent 100%)",
    pointerEvents: "none",
  },
  info: {
    position: "absolute",
    bottom: "5rem",
    left: "1rem",
    right: "5rem",
    zIndex: 10,
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
  },
  username: {
    fontWeight: 700,
    fontSize: "0.95rem",
    color: "#ffffff",
    textShadow: "0 1px 4px rgba(0,0,0,0.6)",
  },
  title: {
    fontWeight: 700,
    fontSize: "1rem",
    color: "#ffffff",
    textShadow: "0 1px 4px rgba(0,0,0,0.6)",
    fontFamily: "var(--font-heading)",
  },
  description: {
    fontSize: "0.85rem",
    color: "rgba(255,255,255,0.9)",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  category: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    marginTop: "0.2rem",
    background: "rgba(255,255,255,0.9)",
    border: "1px solid",
    color: "#1f2937",
    borderRadius: uiTokens.radiusPill,
    padding: "0.2rem 0.7rem",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    flexShrink: 0,
  },
  actions: {
    position: "absolute",
    right: "0.75rem",
    bottom: "5rem",
    zIndex: 10,
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    alignItems: "center",
  },
  actionBtn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.2rem",
    opacity: 0.9,
  },
  actionBtnActive: {
    opacity: 1,
    transform: "translateY(-1px)",
  },
  actionIcon: {
    fontSize: "1.5rem",
    color: "#ffffff",
    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.45))",
  },
  actionLabel: {
    fontSize: "0.7rem",
    fontWeight: 700,
    color: "#ffffff",
    textShadow: "0 1px 3px rgba(0,0,0,0.8)",
  },
};
