import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { videoAPI } from "../../api";
import { getApiErrorMessage } from "../../utils/apiError";

export const fetchVideos = createAsyncThunk("videos/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const [videosRes, likesRes, bookmarksRes] = await Promise.all([
      videoAPI.getAll(),
      videoAPI.myLikes().catch(() => ({ data: { liked: [] } })),
      videoAPI.myBookmarks().catch(() => ({ data: { bookmarked: [] } })),
    ]);
    return {
      videos: videosRes.data.videos,
      likedIds: likesRes.data.liked,
      bookmarkedIds: bookmarksRes.data.bookmarked,
    };
  } catch (err) {
    return rejectWithValue(getApiErrorMessage(err, "Failed to load videos"));
  }
});

const videosSlice = createSlice({
  name: "videos",
  initialState: {
    items: [],
    likedIds: [],
    bookmarkedIds: [],
    loading: false,
    error: null,
  },
  reducers: {
    optimisticLike(state, action) {
      const { videoId } = action.payload;
      const video = state.items.find((v) => v.id === videoId);
      const isLiked = state.likedIds.includes(videoId);

      if (isLiked) {
        state.likedIds = state.likedIds.filter((id) => id !== videoId);
        if (video) video.like_count = Math.max(0, video.like_count - 1);
      } else {
        state.likedIds.push(videoId);
        if (video) video.like_count += 1;
      }
    },
    revertLike(state, action) {
      const { videoId, originalCount } = action.payload;
      const video = state.items.find((v) => v.id === videoId);
      const isLiked = state.likedIds.includes(videoId);

      if (isLiked) {
        state.likedIds = state.likedIds.filter((id) => id !== videoId);
      } else {
        state.likedIds.push(videoId);
      }
      if (video) video.like_count = originalCount;
    },
    toggleBookmarkLocal(state, action) {
      const { videoId } = action.payload;
      if (state.bookmarkedIds.includes(videoId)) {
        state.bookmarkedIds = state.bookmarkedIds.filter((id) => id !== videoId);
      } else {
        state.bookmarkedIds.push(videoId);
      }
    },
    resetUserVideoState(state) {
      state.likedIds = [];
      state.bookmarkedIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVideos.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchVideos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.videos;
        state.likedIds = action.payload.likedIds;
        state.bookmarkedIds = action.payload.bookmarkedIds;
      })
      .addCase(fetchVideos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { optimisticLike, revertLike, toggleBookmarkLocal, resetUserVideoState } = videosSlice.actions;
export default videosSlice.reducer;
