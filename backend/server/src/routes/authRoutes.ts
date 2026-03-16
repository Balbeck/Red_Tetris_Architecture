import express from 'express';
import crypto from 'crypto';

// ── In-memory storage (simple auth, no DB needed) ──────────────────────────────
interface User {
  id: string;
  username: string;
  email: string;
  password: string; // In production, this should be hashed
  type: 'registered';
}

const users: Map<string, User> = new Map();
const tokens: Map<string, string> = new Map(); // token → userId

function generateToken(): string {
  return Buffer.from(crypto.randomUUID()).toString('base64');
}

function generateUserId(): string {
  return crypto.randomUUID();
}

// ── Router ─────────────────────────────────────────────────────────────────────
const router = express.Router();

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Response: { token, user: { id, username, email, type } }
 */
router.post('/login', (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  // Find user by email
  let user: User | undefined;
  for (const u of users.values()) {
    if (u.email === email) {
      user = u;
      break;
    }
  }

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Generate token
  const token = generateToken();
  tokens.set(token, user.id);

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      type: user.type,
    },
  });
});

/**
 * POST /api/auth/register
 * Body: { email, username, password }
 * Response: { token, user: { id, username, email, type } }
 */
router.post('/register', (req, res) => {
  const { email, username, password } = req.body as {
    email: string;
    username: string;
    password: string;
  };

  if (!email || !username || !password) {
    return res
      .status(400)
      .json({ error: 'Email, username, and password are required' });
  }

  // Check if email or username already exists
  for (const u of users.values()) {
    if (u.email === email) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    if (u.username === username) {
      return res.status(409).json({ error: 'Username already taken' });
    }
  }

  // Create new user
  const userId = generateUserId();
  const newUser: User = {
    id: userId,
    username,
    email,
    password,
    type: 'registered',
  };

  users.set(userId, newUser);

  // Generate token
  const token = generateToken();
  tokens.set(token, userId);

  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      type: newUser.type,
    },
  });
});

/**
 * GET /api/auth/check-username?username=xxx
 * Response: { available: boolean }
 */
router.get('/check-username', (req, res) => {
  const { username } = req.query as { username: string };

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  let available = true;
  for (const u of users.values()) {
    if (u.username === username) {
      available = false;
      break;
    }
  }

  res.json({ available });
});

/**
 * GET /api/auth/check-email?email=xxx
 * Response: { available: boolean }
 */
router.get('/check-email', (req, res) => {
  const { email } = req.query as { email: string };

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  let available = true;
  for (const u of users.values()) {
    if (u.email === email) {
      available = false;
      break;
    }
  }

  res.json({ available });
});

export default router;
