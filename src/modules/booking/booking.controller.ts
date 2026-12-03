import type { Request, Response } from "express";
import { bookingService } from './booking.service';
import type { IBooking } from "./booking.interface";

const createBooking = async (req: Request, res: Response) =>{
    const result = await bookingService.createBookingIntoDB(
        req.body as IBooking,
        req.user!.id,
        req.user!.role
    )

    res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: result
    })
}

const getMyBooking = async (req: Request, res: Response) =>{
    const result = await bookingService.getMyBookingsFromDB(
        req.user!.id,
    )

    res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: result
    })
}



export const bookingController = {
    createBooking,
    getMyBooking
}