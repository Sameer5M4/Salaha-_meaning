import { Schema, model } from 'mongoose';
import { IChunkUpload } from './chunk-upload.interface';

const ChunkUploadSchema = new Schema<IChunkUpload>({
    uploadSessionId: { type: String, required: true, unique: true, index: true },
    masjidId: { type: String, required: true, index: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
    totalChunks: { type: Number, required: true },
    receivedChunks: { type: [Number], default: [] },
    status: {
        type: String,
        enum: ['uploading', 'combining', 'completed', 'failed', 'expired'],
        default: 'uploading',
        index: true
    },
    prayerType: { type: String },
    expiresAt: { type: Date, required: true, index: true },
    combinedFilePath: { type: String },
    error: { type: String }
}, {
    timestamps: true
});

// Index for cleanup queries
ChunkUploadSchema.index({ status: 1, expiresAt: 1 });

// TTL index to auto-delete expired documents after 7 days
ChunkUploadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

const ChunkUpload = model<IChunkUpload>('ChunkUpload', ChunkUploadSchema);
export default ChunkUpload;
