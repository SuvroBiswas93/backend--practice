export interface RoomImage {
    id: string;
    url: string;
    roomId: string;
}

export interface UploadRoomImageInput {
    roomId: string;
    fileBuffer: Buffer;
    mimeType: string;
    originalName: string;
}

export interface UpdateRoomImageInput {
    roomId?: string;
}
