import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { IEvent, IUpdateEvent } from "./event.interface";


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

const getSingleEventFromDB = async (id: number) => {

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(404, 'Event not found');
    }

    const result = await pool.query(
        `SELECT
            e.*,
            u.id AS organizer_obj_id,
            u.name AS organizer_name,
            u.email AS organizer_email
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.id = $1`,
        [id]
    );

    if (result.rows.length === 0) {
        throw new AppError(404, 'Event not found');
    }

    return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {

    let result;

    if (search) {
        result = await pool.query(
            `SELECT * FROM events
             WHERE title ILIKE $1 OR description ILIKE $1
             ORDER BY created_at DESC`,
            [`%${search}%`]
        );
    } else {
        result = await pool.query(
            `SELECT * FROM events
             ORDER BY created_at DESC`
        );
    }

    return result.rows;
};

const updateEventIntoDB = async (
    id: number,
    organizerId: number,
    payload: IUpdateEvent
) => {

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(404, 'Event not found');
        }

        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, 'Event not found');
        }

        const event = eventResult.rows[0];

        if (event.organizer_id !== organizerId) {
            throw new AppError(403, 'You cannot update this event');
        }

        const allowedFields = [
            'title',
            'description',
            'category',
            'date',
            'location',
            'total_seats',
            'price'
        ];

        const updates: string[] = [];
        const values: (string | number)[] = [];

        for (const field of allowedFields) {
            const value = payload[field as keyof IUpdateEvent];

            if (value !== undefined) {
                values.push(value);
                updates.push(`${field} = $${values.length}`);
            }
        }

        if (updates.length === 0) {
            throw new AppError(400, 'At least one field is required to update');
        }

        if (payload.total_seats !== undefined) {

            if (!Number.isInteger(payload.total_seats) ||
                payload.total_seats <= 0) {
                throw new AppError(400, 'Total seats must be a positive number');
            }

            const bookingResult = await client.query(
                `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_tickets
                 FROM bookings
                 WHERE event_id = $1 AND status = 'confirmed'`,
                [id]
            );

            const soldTickets = Number(bookingResult.rows[0].sold_tickets);

            if (payload.total_seats < soldTickets) {
                throw new AppError(400, 'Total seats cannot be less than booked tickets');
            }

            const availableSeats = payload.total_seats - soldTickets;

            values.push(availableSeats);
            updates.push(`available_seats = $${values.length}`);
        }

        if (payload.price !== undefined &&
            (!Number.isFinite(Number(payload.price)) || Number(payload.price) < 0)) {
            throw new AppError(400, 'Price must be zero or greater');
        }

        if (payload.date !== undefined &&
            Number.isNaN(new Date(payload.date).getTime())) {
            throw new AppError(400, 'Invalid event date');
        }

        values.push(id);

        const result = await client.query(
            `UPDATE events
             SET ${updates.join(', ')}
             WHERE id = $${values.length}
             RETURNING *`,
            values
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

const deleteEventFromDB = async (id: number, organizerId: number) => {
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, "Invalid event id");
    }

    const eventResult = await pool.query(
        `SELECT id, organizer_id FROM events WHERE id = $1`,
        [id]
    );

    if (eventResult.rows.length === 0) {
        throw new AppError(404, "Event not found");
    }

    if (eventResult.rows[0].organizer_id !== organizerId) {
        throw new AppError(403, "You cannot delete this event");
    }

    const confirmedBooking = await pool.query(
        `   SELECT 1 FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
        LIMIT 1
     `,
        [id]
    );

    if (confirmedBooking.rows.length > 0) {
        throw new AppError(400, "Cannot delete an event with confirmed bookings");
    }

    await pool.query(`DELETE FROM events WHERE id = $1`, [id]);

    return null;
};

export const eventService = {
    createEventIntoDB,
    updateEventIntoDB,
    deleteEventFromDB,
    getSingleEventFromDB,
    getAllEventsFromDB
}