import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { IEvent } from "./event.interface";


const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payload;

    if (!title || !description || !category || !date || !location || total_seats === undefined || price === undefined) {
        throw new AppError(400, 'All event fields are required');
    }

    if (!Number.isInteger(total_seats) || total_seats <= 0) {
        throw new AppError(400, 'Total seats must be a positive number');
    }

    if (!Number.isFinite(price) || Number(price) < 0) {
        throw new AppError(400, 'Price must be zero or greater');
    }

    const result = await pool.query(
        `INSERT INTO events 
        (title , description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *
        `,
        [title, description, category, date, location, total_seats, price, organizerId]
    )
    return result.rows[0];

}


export const eventService = {
    createEventIntoDB
}