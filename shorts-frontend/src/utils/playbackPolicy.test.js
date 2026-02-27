import { describe, it, expect, vi } from "vitest";
import { attemptVideoPlay } from "./playbackPolicy";

describe("attemptVideoPlay", () => {
  it("plays successfully when browser allows autoplay", async () => {
    const video = { play: vi.fn().mockResolvedValue(undefined), muted: false };
    const result = await attemptVideoPlay(video, { fallbackToMuted: false });
    expect(video.play).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ played: true, forcedMuted: false });
  });

  it("falls back to muted play when enabled", async () => {
    const video = {
      play: vi.fn().mockRejectedValueOnce(new Error("blocked")).mockResolvedValueOnce(undefined),
      muted: false,
    };
    const result = await attemptVideoPlay(video, { fallbackToMuted: true });
    expect(video.play).toHaveBeenCalledTimes(2);
    expect(video.muted).toBe(true);
    expect(result).toEqual({ played: true, forcedMuted: true });
  });
});

