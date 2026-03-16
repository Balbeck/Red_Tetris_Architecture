import { Request, Response, NextFunction } from 'express';
export interface AppError extends Error {
    status?: number;
}
export declare function errorMiddleware(err: AppError, _req: Request, res: Response, _next: NextFunction): void;
export declare function notFoundMiddleware(_req: Request, res: Response): void;
//# sourceMappingURL=errorMiddleware.d.ts.map