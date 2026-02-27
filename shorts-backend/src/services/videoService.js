const pool = require("../config/db");

async function createVideo({ title, description, category, file_path, user_id }) {
  const result = await pool.query(
    `INSERT INTO videos (title, description, category, file_path, user_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [title, description, category, file_path, user_id]
  );
  return result.rows[0];
}

async function getAllVideos() {
  const result = await pool.query(
    `SELECT v.*, u.username
     FROM videos v
     JOIN users u ON u.id = v.user_id
     ORDER BY v.created_at DESC`
  );
  return result.rows;
}

async function getVideoById(id) {
  const result = await pool.query(
    `SELECT v.*, u.username
     FROM videos v
     JOIN users u ON u.id = v.user_id
     WHERE v.id = $1`,
    [id]
  );

  if (!result.rows[0]) {
    const err = new Error("Video not found");
    err.status = 404;
    throw err;
  }

  return result.rows[0];
}

async function toggleLike(userId, videoId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const videoRow = await client.query(
      "SELECT id FROM videos WHERE id = $1 FOR UPDATE",
      [videoId]
    );
    if (videoRow.rows.length === 0) {
      const err = new Error("Video not found");
      err.status = 404;
      throw err;
    }

    let liked;

    const deleted = await client.query(
      "DELETE FROM likes WHERE user_id = $1 AND video_id = $2 RETURNING 1",
      [userId, videoId]
    );

    if (deleted.rowCount > 0) {
      await client.query(
        "UPDATE videos SET like_count = like_count - 1 WHERE id = $1",
        [videoId]
      );
      liked = false;
    } else {
      const inserted = await client.query(
        "INSERT INTO likes (user_id, video_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING 1",
        [userId, videoId]
      );

      if (inserted.rowCount > 0) {
        await client.query(
          "UPDATE videos SET like_count = like_count + 1 WHERE id = $1",
          [videoId]
        );
      }
      liked = true;
    }

    const updated = await client.query(
      "SELECT like_count FROM videos WHERE id = $1",
      [videoId]
    );

    await client.query("COMMIT");
    return { liked, like_count: updated.rows[0].like_count };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function addComment(userId, videoId, content) {
  const result = await pool.query(
    `INSERT INTO comments (user_id, video_id, content)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, videoId, content]
  );
  return result.rows[0];
}

async function getComments(videoId) {
  const result = await pool.query(
    `SELECT c.*, u.username
     FROM comments c
     JOIN users u ON u.id = c.user_id
     WHERE c.video_id = $1
     ORDER BY c.created_at DESC`,
    [videoId]
  );
  return result.rows;
}

async function toggleBookmark(userId, videoId) {
  const existing = await pool.query(
    "SELECT 1 FROM bookmarks WHERE user_id = $1 AND video_id = $2",
    [userId, videoId]
  );

  if (existing.rows.length > 0) {
    await pool.query(
      "DELETE FROM bookmarks WHERE user_id = $1 AND video_id = $2",
      [userId, videoId]
    );
    return { bookmarked: false };
  }

  await pool.query(
    "INSERT INTO bookmarks (user_id, video_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [userId, videoId]
  );
  return { bookmarked: true };
}

async function getUserLikes(userId) {
  const result = await pool.query(
    "SELECT video_id FROM likes WHERE user_id = $1",
    [userId]
  );
  return result.rows.map((r) => r.video_id);
}

async function getUserBookmarks(userId) {
  const result = await pool.query(
    "SELECT video_id FROM bookmarks WHERE user_id = $1",
    [userId]
  );
  return result.rows.map((r) => r.video_id);
}

module.exports = {
  createVideo,
  getAllVideos,
  getVideoById,
  toggleLike,
  addComment,
  getComments,
  toggleBookmark,
  getUserLikes,
  getUserBookmarks,
};
