import { useRef, useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import useInView from "../hooks/useInView";
import { optimisticLike, revertLike, toggleBookmarkLocal } from "../redux/slices/videosSlice";
import { videoAPI } from "../api";
import { attemptVideoPlay } from "../utils/playbackPolicy";
import { uiTokens } from "../styles/tokens";

const VIDEO_LAYOUT_MODE = "contained";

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

    if (isInView) {
      attemptPlay(el);
    } else {
      el.pause();
    }
  }, [attemptPlay, isInView]);

  useEffect(() => {
    if (!shouldAutoplayOnMount) return;
    const el = videoRef.current;
    if (!el) return;
    attemptPlay(el);
  }, [attemptPlay, shouldAutoplayOnMount]);

  useEffect(() => {
    return () => clearTimeout(clickIconTimer.current);
  }, []);

  const handleVideoClick = () => {
    const el = videoRef.current;
    if (!el) return;

    if (el.paused) {
      el.play();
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
      // API failed — roll back the optimistic update
      dispatch(revertLike({ videoId: video.id, originalCount }));
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) return navigate("/login");
    dispatch(toggleBookmarkLocal({ videoId: video.id }));
    try {
      await videoAPI.bookmark(video.id);
    } catch {
      // Roll back on failure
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
        {/* Video element */}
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
            style={styles.pauseIcon}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {clickIcon === "play" ? "▶" : "⏸"}
          </motion.div>
        )}

        <div style={styles.scrim} />

        <div style={styles.info}>
          <p style={styles.username}>@{video.username}</p>
          <p style={styles.title}>{video.title}</p>
          {video.description && (
            <p style={styles.description}>{video.description}</p>
          )}
          {video.category && <span style={styles.category}>{video.category}</span>}
        </div>

        <div style={styles.actions}>
          <ActionBtn
            icon={isLiked ? "❤️" : "🤍"}
            label={video.like_count}
            onClick={handleLike}
            active={isLiked}
          />
          <ActionBtn icon="💬" label="Comment" onClick={handleComment} />
          <ActionBtn
            icon={isBookmarked ? "🔖" : "📌"}
            label={isBookmarked ? "Saved" : "Save"}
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
      whileTap={{ scale: 0.85 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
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
    background: "#000",
  },
  frame: {
    position: "relative",
    overflow: "hidden",
    background: "#000",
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
    background: "#000",
    cursor: "pointer",
  },
  videoFullscreen: {
    objectFit: "cover",
  },
  videoContained: {
    objectFit: "contain",
  },
  pauseIcon: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    fontSize: "3.5rem",
    pointerEvents: "none",
    zIndex: 5,
  },
  scrim: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%, transparent 100%)",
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
    textShadow: "0 1px 4px rgba(0,0,0,0.6)",
  },
  title: {
    fontWeight: 600,
    fontSize: "1rem",
    textShadow: "0 1px 4px rgba(0,0,0,0.6)",
  },
  description: {
    fontSize: "0.85rem",
    color: "rgba(255,255,255,0.85)",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  category: {
    display: "inline-block",
    marginTop: "0.2rem",
    background: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(4px)",
    borderRadius: 20,
    padding: "0.2rem 0.7rem",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  actions: {
    position: "absolute",
    right: "0.75rem",
    bottom: "5rem",
    zIndex: 10,
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
    alignItems: "center",
  },
  actionBtn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.25rem",
    opacity: 0.9,
  },
  actionBtnActive: {
    opacity: 1,
  },
  actionIcon: {
    fontSize: "1.75rem",
    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))",
  },
  actionLabel: {
    fontSize: "0.7rem",
    fontWeight: 600,
    textShadow: "0 1px 3px rgba(0,0,0,0.8)",
  },
};
