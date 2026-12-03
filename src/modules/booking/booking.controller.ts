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

const getMyBooking = async (req: Request, res: Response) => {
  const result = await bookingService.getMyBookingsFromDB(req.user!.id);

  res.status(200).json({
    success: true,
    message: 'Bookings retrieved successfully',
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response) => {

    const id = Number(req.params.id);

    const result = await bookingService.cancelBookingIntoDB(
        id,
        req.user!.id
    );

    res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
        data: result
    });
};

export const bookingController = {
    createBooking,
    getMyBooking,
    cancelBooking
}