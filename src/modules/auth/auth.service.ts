import { pool } from '../../config/db';
import type { ISignup, ILogin } from './auth.interface';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../config/env';
import AppError from '../../utils/appError';

const createUserIntoDB = async (payload: ISignup) => {
    const { name, email, password, role } = payload;

    if (!name || !email || !password) {
        throw new AppError(400, "Name, email & password are required");
    }

    if (role && !['attendee', 'organizer'].includes(role)) {
        throw new AppError(400, 'Invalid user role');
    }

    const user = await pool.query(`
    SELECT * FROM users WHERE email = $1  
        `, [email])

    if (user.rows.length > 0) {
        throw new AppError(409, 'Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await pool.query(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1,$2,$3,$4)
         RETURNING id , name , email, role, created_at, updated_at
        `, [name, email, hashedPassword, role || 'attendee']
    )

    return result.rows[0];
}

const loginUserIntoDB = async (payload: ILogin) => {

    const { email, password } = payload;

    if (!email || !password) {
        throw new AppError(400, 'Email and password required');
    }

    const user = await pool.query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    if (user.rows.length === 0 || !(await bcrypt.compare(password, user.rows[0].password))) {
        throw new AppError(401, 'Invalid email or password');
    }

    const jwtPayload = {
        id: user.rows[0].id,
        role: user.rows[0].role
    };

    const token = jwt.sign(
        jwtPayload,
        config.jwt_secret as string,{
            expiresIn: "3d" 
        }
       
    );

    return {
        token,
        user: {
            id: user.rows[0].id,
            name: user.rows[0].name,
            email: user.rows[0].email,
            role: user.rows[0].role
        }
    };
};


export const authService = {
    createUserIntoDB,
    loginUserIntoDB
};
