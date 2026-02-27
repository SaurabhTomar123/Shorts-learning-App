export async function attemptVideoPlay(videoEl, { fallbackToMuted = false } = {}) {
  if (!videoEl) return { played: false, forcedMuted: false };

  try {
    await videoEl.play();
    return { played: true, forcedMuted: false };
  } catch {
    if (!fallbackToMuted) return { played: false, forcedMuted: false };
    videoEl.muted = true;
    try {
      await videoEl.play();
      return { played: true, forcedMuted: true };
    } catch {
      return { played: false, forcedMuted: true };
    }
  }
}

