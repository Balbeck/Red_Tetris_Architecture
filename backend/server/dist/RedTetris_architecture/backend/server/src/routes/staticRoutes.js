"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// Health check route
router.get('/health', (_req, res) => {
    res.status(200).json({ status: 'OK', message: 'Red Tetris server is running' });
});
// Hello World entry point
router.get('/', (_req, res) => {
    res.status(200).send('Hello World');
});
exports.default = router;
//# sourceMappingURL=staticRoutes.js.map