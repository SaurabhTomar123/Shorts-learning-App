import api from "./axios";

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
};

// ── Videos ───────────────────────────────────────────────────────────────────

export const videoAPI = {
  getAll: () => api.get("/videos"),
  getOne: (id) => api.get(`/videos/${id}`),
  create: (data) => api.post("/videos", data),

  like: (id) => api.post(`/videos/${id}/like`),
  bookmark: (id) => api.post(`/videos/${id}/bookmark`),

  getComments: (id) => api.get(`/videos/${id}/comments`),
  addComment: (id, content) => api.post(`/videos/${id}/comment`, { content }),

  myLikes: () => api.get("/videos/me/likes"),
  myBookmarks: () => api.get("/videos/me/bookmarks"),
};
