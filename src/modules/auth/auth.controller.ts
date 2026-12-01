import type { Request, Response } from 'express';
import { authService } from './auth.service';
import type { ISignup, ILogin } from './auth.interface';

const signupUser = async (req: Request, res: Response) => {

    const result = await authService.createUserIntoDB(req.body as ISignup);

    res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
    });
};

const loginUser = async (req: Request, res: Response) => {

    const result = await authService.loginUserIntoDB(req.body as ILogin);

    res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
    });
};


export const authController = {
    signupUser,
    loginUser,
};