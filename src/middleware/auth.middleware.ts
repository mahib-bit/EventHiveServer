import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import AppError from "../utils/appError";
import type { AuthUser, UserRole } from "../utils/express.userDetails";

const auth = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            throw new AppError(401, "You are not authorized");
        }

        const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

        if (!token) {
            throw new AppError(401, "You are not authorized");
        }

        const decoded = jwt.verify(token, config.jwt_secret as string);

        req.user = decoded as AuthUser;

        next();
    } catch {
        next(new AppError(401, "Invalid or expired token"));
    }
};

const authorize = (...roles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError(401, "You are not authorized"));
        }

        if (!roles.includes(req.user.role)) {
            return next(new AppError(403, "You do not have permission"));
        }

        next();
    };
};

export const authMiddleware = {
    auth,
    authorize,
};