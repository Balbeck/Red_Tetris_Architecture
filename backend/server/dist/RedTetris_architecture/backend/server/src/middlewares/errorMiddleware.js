"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = errorMiddleware;
exports.notFoundMiddleware = notFoundMiddleware;
function errorMiddleware(err, _req, res, _next) {
    const status = err.status ?? 500;
    const message = err.message ?? 'Internal Server Error';
    console.error(`[Error] ${status} - ${message}`);
    res.status(status).json({ error: message });
}
function notFoundMiddleware(_req, res) {
    res.status(404).json({ error: 'Route not found' });
}
//# sourceMappingURL=errorMiddleware.js.map