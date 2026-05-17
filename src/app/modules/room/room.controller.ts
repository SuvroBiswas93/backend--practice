
import type { Request, Response } from "express";
import { roomService } from "./room.service";
import type { CreateRoomInput, UpdateRoomInput } from "./room.interface";

//helper function
const  gethotelId = (req:Request):string =>{
    return (req as any ).user?.hotelId ||'mock-hotel-123'
}


//create room 

export const createRoom = async(req:Request , res:Response) =>{

    try {
        const hotelId = gethotelId(req)
        const room = await roomService.createRoom(hotelId, req.body as CreateRoomInput)
        
        res.status(201).json({
            success: true,
            message: "Room created successfully",
            data: room
        })

    } catch (error) {
        console.log('error',error)
        res.status(400).json({
            success: false,
            message: "Failed to create room",
            error: error
        })
    }
}


//get all rooms 

export const getAllRooms = async(req:Request , res:Response) =>{
    try {
        const hotelId = gethotelId(req)
        const rooms = await roomService.getRoomsForList(hotelId)
        
        res.status(200).json({
            success: true,
            message: "Rooms fetched successfully",
            data: rooms
        })
    } catch (error) {
        console.log('error',error)
        res.status(400).json({
            success: false,
            message: "Failed to fetch rooms",
            error: error
        })
    }
}

// get room by id

export const getRoomById = async(req:Request , res:Response) =>{
    try {
        const hotelId = gethotelId(req)
        const {id} = req.params
        const room = await roomService.getRoomById(hotelId, id as string)

           if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found',
            });
        }
        
        res.status(200).json({
            success: true,
            message: "Room fetched successfully",
            data: room
        })

    } catch (error) {
        console.log('error',error)
        res.status(400).json({
            success: false,
            message: "Failed to fetch room",
            error: error
        })
    }
}
//update room

export const updateRoom = async (req: Request, res: Response) => {
    try {
        const hotelId = gethotelId(req);
        const { id } = req.params;

        const room = await roomService.updateRoom(
            hotelId,
            id as string,
            req.body as UpdateRoomInput
        );

        res.status(200).json({
            success: true,
            data: room,
        });

    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// TOGGLE ROOM ACTIVE
export const toggleRoomActive = async (
    req: Request,
    res: Response
) => {
    try {
        const hotelId = gethotelId(req);

        const { id } = req.params;
        const { isActive } = req.body;

        const room = await roomService.toggleRoomActive(
            hotelId,
            id as string,
            isActive
        );

        res.status(200).json({
            success: true,
            data: room,
        });

    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};