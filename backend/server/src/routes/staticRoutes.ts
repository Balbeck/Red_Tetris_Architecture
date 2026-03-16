import { Router, Request, Response } from 'express';

const router = Router();

// Health check route
router.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', message: 'Red Tetris server is running' });
});

// Hello World entry point
router.get('/', (_req: Request, res: Response) => {
  res.status(200).send('Hello World');
});

export default router;
