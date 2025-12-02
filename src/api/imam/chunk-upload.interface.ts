export interface IChunkUploadData {
    uploadSessionId: string;
    masjidId: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    totalChunks: number;
    receivedChunks: number[];
    status: 'uploading' | 'combining' | 'completed' | 'failed' | 'expired';
    prayerType?: string;
    expiresAt: Date;
    createdAt?: Date;
    updatedAt?: Date;
    combinedFilePath?: string;
    error?: string;
}

export interface IChunkUpload extends IChunkUploadData {
    _id?: any;
}
