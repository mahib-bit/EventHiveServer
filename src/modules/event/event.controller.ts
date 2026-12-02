import type { Request, Response } from "express";
import { eventService } from "./event.service";
import type { IEvent, IUpdateEvent } from "./event.interface";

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

const updateEvent = async (req: Request, res: Response) => {

    const id = Number(req.params.id);

    const result = await eventService.updateEventIntoDB(
        id,
        req.user!.id,
        req.body as IUpdateEvent
    );

    res.status(200).json({
        success: true,
        message: 'Event updated successfully',
        data: result
    });
};

export const eventController = {
    createEvent,
    updateEvent,
    
}