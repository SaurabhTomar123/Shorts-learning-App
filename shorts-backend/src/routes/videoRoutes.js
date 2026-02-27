const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middlewares/authMiddleware");
const {
  create,
  upload,
  getAll,
  getOne,
  like,
  comment,
  comments,
  bookmark,
  myLikes,
  myBookmarks,
} = require("../controllers/videoController");

const router = express.Router();
const maxUploadSizeMb = Number(process.env.MAX_VIDEO_UPLOAD_MB || 100);
const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxUploadSizeMb * 1024 * 1024 },
});

router.get("/me/likes", authMiddleware, myLikes);
router.get("/me/bookmarks", authMiddleware, myBookmarks);

router.post("/", authMiddleware, create);
router.post("/upload", authMiddleware, uploadMiddleware.single("video"), upload);
router.get("/", getAll);
router.get("/:id", getOne);

router.post("/:id/like", authMiddleware, like);
router.post("/:id/comment", authMiddleware, comment);
router.get("/:id/comments", comments);
router.post("/:id/bookmark", authMiddleware, bookmark);

module.exports = router;
