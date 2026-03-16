"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = exports.httpServer = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const staticRoutes_1 = __importDefault(require("./routes/staticRoutes"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const errorMiddleware_1 = require("./middlewares/errorMiddleware");
const socketHandler_1 = require("./socket/socketHandler");
dotenv_1.default.config();
const PORT = process.env.PORT ?? 3001;
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:3000';
// ── Express App ──────────────────────────────────────────────────────────────
const app = (0, express_1.default)();
exports.app = app;
app.use((0, cors_1.default)({ origin: CLIENT_URL, credentials: true }));
app.use(express_1.default.json());
app.use('/', staticRoutes_1.default);
app.use('/api/auth', authRoutes_1.default);
app.use(errorMiddleware_1.notFoundMiddleware);
app.use(errorMiddleware_1.errorMiddleware);
// ── HTTP Server + Socket.io ───────────────────────────────────────────────────
const httpServer = http_1.default.createServer(app);
exports.httpServer = httpServer;
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: CLIENT_URL,
        methods: ['GET', 'POST'],
        credentials: true,
    },
});
exports.io = io;
(0, socketHandler_1.registerSocketHandlers)(io);
// ── Start ─────────────────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
    console.log(`🚀 Red Tetris server running on http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map