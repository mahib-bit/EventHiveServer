import type { IBooking } from './booking.interface';
import type { UserRole } from '../../utils/express.userDetails';
import AppError from '../../utils/appError';
import { pool } from '../../config/db';

const createBookingIntoDB = async (
    payload: IBooking,
    attendeeId: number,
    userRole: UserRole
) => {
    const { event_id, tickets_booked } = payload;

    if (event_id === undefined || tickets_booked === undefined) {
        throw new AppError(400, 'Event ID and num of tickets are required');
    }

    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
        throw new AppError(400, 'Tickets booked must be a positive number');
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [event_id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, 'Event not found');
        }

        const event = eventResult.rows[0];

        if (userRole === 'organizer' && event.organizer_id === attendeeId) {
            throw new AppError(403, 'You cannot book your own event');
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(400, 'Cannot book a past event');
        }

        if (event.available_seats < tickets_booked) {
            throw new AppError(400, 'Not enough available seats');
        }

        const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        const result = await client.query(
            `INSERT INTO bookings
             (event_id, attendee_id, tickets_booked, total_price, status)
             VALUES ($1, $2, $3, $4, 'confirmed')
             RETURNING *`,
            [event_id, attendeeId, tickets_booked, totalPrice]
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

const getMyBookingsFromDB = async (attendeeId: number) => {
    const result = await pool.query(
        `
        SELECT
        b.*,
        json_build_object(
            'id', e.id,
            'title', e.title,
            'date', e.date,
            'location', e.location
        ) AS event
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b. attendee_id = $1
         ORDER BY b.created_at DESC
        `, [attendeeId]
    )
    return result.rows
}

const cancelBookingIntoDB = async (
    id: number,
    attendeeId: number
) => {

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(404, 'Booking not found');
        }

        const bookingResult = await client.query(
            `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (bookingResult.rows.length === 0) {
            throw new AppError(404, 'Booking not found');
        }

        const booking = bookingResult.rows[0];

        if (booking.attendee_id !== attendeeId) {
            throw new AppError(403, 'You cannot cancel this booking');
        }

        if (booking.status === 'cancelled') {
            throw new AppError(409, 'Booking is already cancelled');
        }

        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [booking.event_id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, 'Event not found');
        }

        const event = eventResult.rows[0];

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(400, 'Cannot cancel booking after the event date');
        }

        const result = await client.query(
            `UPDATE bookings
             SET status = 'cancelled'
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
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

export const bookingService = {
    createBookingIntoDB,
    getMyBookingsFromDB,
    cancelBookingIntoDB
};