const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { signToken } = require("../utils/jwt");

const SALT_ROUNDS = 12;

async function registerUser({ username, email, password }) {
  const existing = await pool.query(
    "SELECT id FROM users WHERE email = $1 OR username = $2",
    [email, username]
  );

  if (existing.rows.length > 0) {
    const conflict = existing.rows[0];
    const err = new Error("Email or username already in use");
    err.status = 409;
    throw err;
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await pool.query(
    `INSERT INTO users (username, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, username, email, created_at`,
    [username, email, hashed]
  );

  const user = result.rows[0];
  const token = signToken({ id: user.id, email: user.email });

  return { user, token };
}

async function loginUser({ email, password }) {
  const result = await pool.query(
    "SELECT id, username, email, password FROM users WHERE email = $1",
    [email]
  );

  const user = result.rows[0];

  const dummyHash = "$2a$12$invalidhashusedtopreventimingtimingattack000000000000";
  const isValid = user
    ? await bcrypt.compare(password, user.password)
    : await bcrypt.compare(password, dummyHash);

  if (!user || !isValid) {
    const err = new Error("Invalid email or password");
    err.status = 401;
    throw err;
  }

  const token = signToken({ id: user.id, email: user.email });

  const { password: _removed, ...safeUser } = user;
  return { user: safeUser, token };
}

async function getUserById(id) {
  const result = await pool.query(
    "SELECT id, username, email, created_at FROM users WHERE id = $1",
    [id]
  );

  if (!result.rows[0]) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }

  return result.rows[0];
}

module.exports = { registerUser, loginUser, getUserById };
