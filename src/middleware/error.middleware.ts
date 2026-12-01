import type { Request, Response, NextFunction } from 'express';
import AppError from '../utils/appError';

const errorMiddleware = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const statusCode = err instanceof AppError ? err.statusCode : 500;

    const message = err instanceof AppError
        ? err.message
        : 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        message,
    });
};

export default errorMiddleware;