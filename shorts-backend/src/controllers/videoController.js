const {
  createVideo,
  getAllVideos,
  getVideoById,
  toggleLike,
  addComment,
  getComments,
  toggleBookmark,
  getUserLikes,
  getUserBookmarks,
} = require("../services/videoService");
const { uploadVideoToSupabase } = require("../services/storageService");
const { asyncHandler } = require("../middlewares/errorMiddleware");

function withVideoUrl(video) {
  const isAbsolute = /^https?:\/\//i.test(video.file_path || "");
  return {
    ...video,
    video_url: isAbsolute ? video.file_path : `/uploads/${video.file_path}`,
  };
}

const create = asyncHandler(async (req, res) => {
  const { title, description, category, file_path } = req.body;

  if (!title || !file_path) {
    return res.status(400).json({ error: "title and file_path are required" });
  }

  const video = await createVideo({
    title,
    description,
    category,
    file_path,
    user_id: req.user.id,
  });

  res.status(201).json({ video: withVideoUrl(video) });
});

const upload = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;
  const file = req.file;

  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }
  if (!file) {
    return res.status(400).json({ error: "video file is required (field: video)" });
  }
  if (!file.mimetype || !file.mimetype.startsWith("video/")) {
    return res.status(400).json({ error: "Only video files are allowed" });
  }

  const { publicUrl } = await uploadVideoToSupabase({
    fileBuffer: file.buffer,
    mimeType: file.mimetype,
    originalName: file.originalname,
    userId: req.user.id,
  });

  const video = await createVideo({
    title,
    description,
    category,
    file_path: publicUrl,
    user_id: req.user.id,
  });

  res.status(201).json({ video: withVideoUrl(video) });
});

const getAll = asyncHandler(async (req, res) => {
  const videos = await getAllVideos();
  res.status(200).json({ videos: videos.map(withVideoUrl) });
});

const getOne = asyncHandler(async (req, res) => {
  const video = await getVideoById(req.params.id);
  res.status(200).json({ video: withVideoUrl(video) });
});

const like = asyncHandler(async (req, res) => {
  const result = await toggleLike(req.user.id, req.params.id);
  res.status(200).json(result);
});

const comment = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: "Comment content cannot be empty" });
  }

  if (content.length > 500) {
    return res.status(400).json({ error: "Comment cannot exceed 500 characters" });
  }

  const newComment = await addComment(req.user.id, req.params.id, content.trim());
  res.status(201).json({ comment: newComment });
});

const comments = asyncHandler(async (req, res) => {
  const videoComments = await getComments(req.params.id);
  res.status(200).json({ comments: videoComments });
});

const bookmark = asyncHandler(async (req, res) => {
  const result = await toggleBookmark(req.user.id, req.params.id);
  res.status(200).json(result);
});

const myLikes = asyncHandler(async (req, res) => {
  const liked = await getUserLikes(req.user.id);
  res.status(200).json({ liked });
});

const myBookmarks = asyncHandler(async (req, res) => {
  const bookmarked = await getUserBookmarks(req.user.id);
  res.status(200).json({ bookmarked });
});

module.exports = { create, upload, getAll, getOne, like, comment, comments, bookmark, myLikes, myBookmarks };
