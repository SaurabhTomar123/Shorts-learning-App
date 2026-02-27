import { describe, it, expect } from "vitest";
import reducer, {
  optimisticLike,
  revertLike,
  toggleBookmarkLocal,
  resetUserVideoState,
} from "./videosSlice";

describe("videosSlice", () => {
  const baseState = {
    items: [{ id: "v1", like_count: 2 }],
    likedIds: [],
    bookmarkedIds: [],
    loading: false,
    error: null,
  };

  it("optimisticLike increments then reverts correctly", () => {
    const liked = reducer(baseState, optimisticLike({ videoId: "v1" }));
    expect(liked.items[0].like_count).toBe(3);
    expect(liked.likedIds).toEqual(["v1"]);

    const reverted = reducer(liked, revertLike({ videoId: "v1", originalCount: 2 }));
    expect(reverted.items[0].like_count).toBe(2);
    expect(reverted.likedIds).toEqual([]);
  });

  it("toggles bookmark and can clear user-specific arrays", () => {
    const bookmarked = reducer(baseState, toggleBookmarkLocal({ videoId: "v1" }));
    expect(bookmarked.bookmarkedIds).toEqual(["v1"]);

    const cleared = reducer(bookmarked, resetUserVideoState());
    expect(cleared.likedIds).toEqual([]);
    expect(cleared.bookmarkedIds).toEqual([]);
  });
});

