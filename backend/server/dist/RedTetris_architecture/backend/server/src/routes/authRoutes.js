"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const crypto_1 = __importDefault(require("crypto"));
const users = new Map();
const tokens = new Map(); // token → userId
function generateToken() {
    return Buffer.from(crypto_1.default.randomUUID()).toString('base64');
}
function generateUserId() {
    return crypto_1.default.randomUUID();
}
// ── Router ─────────────────────────────────────────────────────────────────────
const router = express_1.default.Router();
/**
 * POST /api/auth/login
 * Body: { email, password }
 * Response: { token, user: { id, username, email, type } }
 */
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    // Find user by email
    let user;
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
    const { email, username, password } = req.body;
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
    const newUser = {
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
    const { username } = req.query;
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
    const { email } = req.query;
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
exports.default = router;
//# sourceMappingURL=authRoutes.js.map