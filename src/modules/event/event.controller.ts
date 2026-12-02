import type { Request, Response } from "express";
import { eventService } from "./event.service";
import type { IEvent } from "./event.interface";

const createEvent = async (req: Request, res: Response) =>{

    const result = await eventService.createEventIntoDB(
        req.body as IEvent,
        req.user!.id
    )

    res.status(201).json({
        success: true,
        message: 'Event created successfully',
        data: result
    })
}

export const eventController = {
    createEvent
}