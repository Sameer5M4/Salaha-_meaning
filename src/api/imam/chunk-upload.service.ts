import ChunkUpload from './chunk-upload.model';
import { IChunkUpload } from './chunk-upload.interface';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const readdir = promisify(fs.readdir);

class ChunkUploadService {
    private getChunkDir(uploadSessionId: string): string {
        return path.join(process.cwd(), 'uploads', 'chunks', uploadSessionId);
    }

    private getChunkPath(uploadSessionId: string, chunkIndex: number): string {
        return path.join(this.getChunkDir(uploadSessionId), `chunk_${chunkIndex}`);
    }

    private async ensureChunkDir(uploadSessionId: string): Promise<void> {
        const dir = this.getChunkDir(uploadSessionId);
        if (!fs.existsSync(dir)) {
            await mkdir(dir, { recursive: true });
        }
    }

    // Initialize a new upload session
    async initializeUpload(
        masjidId: string,
        fileName: string,
        fileSize: number,
        totalChunks: number,
        mimeType: string,
        prayerType?: string
    ): Promise<IChunkUpload> {
        try {
            // Generate unique session ID
            const uploadSessionId = uuidv4();

            // Set expiration to 24 hours from now
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24);

            // Create upload session record
            const uploadSession = new ChunkUpload({
                uploadSessionId,
                masjidId,
                fileName,
                fileSize,
                totalChunks,
                mimeType,
                prayerType,
                status: 'uploading',
                receivedChunks: [],
                expiresAt
            });

            const saved = await uploadSession.save();

            // Create directory for chunks
            await this.ensureChunkDir(uploadSessionId);

            return saved.toObject();
        } catch (error) {
            throw error;
        }
    }

    // Upload a single chunk
    async uploadChunk(
        uploadSessionId: string,
        chunkIndex: number,
        chunkData: Buffer
    ): Promise<{ received: number; total: number; isComplete: boolean }> {
        try {
            // Get upload session
            const session = await ChunkUpload.findOne({ uploadSessionId });

            if (!session) {
                throw new Error('Upload session not found');
            }

            if (session.status !== 'uploading') {
                throw new Error(`Invalid session status: ${session.status}`);
            }

            if (new Date() > session.expiresAt) {
                session.status = 'expired';
                await session.save();
                throw new Error('Upload session has expired');
            }

            // Check if chunk index is valid
            if (chunkIndex < 0 || chunkIndex >= session.totalChunks) {
                throw new Error(`Invalid chunk index: ${chunkIndex}`);
            }

            // Check if chunk already received
            if (session.receivedChunks.includes(chunkIndex)) {
                // Already received, just return current status
                return {
                    received: session.receivedChunks.length,
                    total: session.totalChunks,
                    isComplete: session.receivedChunks.length === session.totalChunks
                };
            }

            // Save chunk to disk
            const chunkPath = this.getChunkPath(uploadSessionId, chunkIndex);
            await writeFile(chunkPath, chunkData);

            // Update session record
            session.receivedChunks.push(chunkIndex);
            session.receivedChunks.sort((a, b) => a - b); // Keep sorted
            await session.save();

            const isComplete = session.receivedChunks.length === session.totalChunks;

            return {
                received: session.receivedChunks.length,
                total: session.totalChunks,
                isComplete
            };
        } catch (error) {
            throw error;
        }
    }

    // Combine all chunks into a single file
    async combineChunks(uploadSessionId: string): Promise<string> {
        try {
            const session = await ChunkUpload.findOne({ uploadSessionId });

            if (!session) {
                throw new Error('Upload session not found');
            }

            if (session.receivedChunks.length === 0) {
                throw new Error('No chunks to combine');
            }

            // Update status to combining
            session.status = 'combining';
            await session.save();

            // Create output directory
            const date = new Date().toISOString().split('T')[0];
            const outputDir = path.join(process.cwd(), 'uploads', session.masjidId, date);

            if (!fs.existsSync(outputDir)) {
                await mkdir(outputDir, { recursive: true });
            }

            // Sanitize filename
            const sanitizedName = path.parse(session.fileName)
                .name
                .replace(/[^a-zA-Z0-9\-_]/g, '-')
                .substring(0, 50);
            const extension = path.extname(session.fileName).toLowerCase();
            const outputFileName = `${sanitizedName}${extension}`;
            const outputPath = path.join(outputDir, outputFileName);

            // Combine chunks in order - ONLY the chunks that were actually uploaded
            // Sort received chunks to ensure proper order
            const sortedChunks = [...session.receivedChunks].sort((a, b) => a - b);

            const writeStream = fs.createWriteStream(outputPath);

            for (const chunkIndex of sortedChunks) {
                const chunkPath = this.getChunkPath(uploadSessionId, chunkIndex);

                if (!fs.existsSync(chunkPath)) {
                    throw new Error(`Missing chunk file: ${chunkIndex}`);
                }

                const chunkBuffer = await readFile(chunkPath);
                writeStream.write(chunkBuffer);
            }

            // Finalize the file
            await new Promise((resolve, reject) => {
                writeStream.end((err: any) => {
                    if (err) reject(err);
                    else resolve(true);
                });
            });

            // Get relative path for storage
            const relativePath = path.join('uploads', session.masjidId, date, outputFileName);

            // Update session
            session.status = 'completed';
            session.combinedFilePath = relativePath;
            await session.save();

            // Clean up chunk files (async, don't wait)
            this.cleanupChunks(uploadSessionId).catch(err =>
                console.error('Error cleaning up chunks:', err)
            );

            return relativePath;
        } catch (error) {
            // Update session status to failed
            const session = await ChunkUpload.findOne({ uploadSessionId });
            if (session) {
                session.status = 'failed';
                session.error = error instanceof Error ? error.message : String(error);
                await session.save();
            }
            throw error;
        }
    }

    // Get upload session status
    async getUploadStatus(uploadSessionId: string): Promise<IChunkUpload | null> {
        try {
            const session = await ChunkUpload.findOne({ uploadSessionId }).lean();
            return session as IChunkUpload | null;
        } catch (error) {
            throw error;
        }
    }

    // Get missing chunks for resume capability
    async getMissingChunks(uploadSessionId: string): Promise<number[]> {
        try {
            const session = await ChunkUpload.findOne({ uploadSessionId });

            if (!session) {
                throw new Error('Upload session not found');
            }

            const allChunks = Array.from({ length: session.totalChunks }, (_, i) => i);
            const missingChunks = allChunks.filter(
                chunk => !session.receivedChunks.includes(chunk)
            );

            return missingChunks;
        } catch (error) {
            throw error;
        }
    }

    // Check if there are gaps in uploaded chunks (for streaming mode)
    // Returns false if chunks are consecutive (0, 1, 2, 3...) or only at the end
    // Returns true if there are gaps in the middle (e.g., 0, 1, 3, 5 - missing 2, 4)
    async hasGapsInChunks(uploadSessionId: string): Promise<boolean> {
        try {
            const session = await ChunkUpload.findOne({ uploadSessionId });

            if (!session) {
                throw new Error('Upload session not found');
            }

            if (session.receivedChunks.length === 0) {
                return true; // No chunks = has gaps
            }

            // Sort chunks
            const sorted = [...session.receivedChunks].sort((a, b) => a - b);

            // Check if chunks are consecutive starting from 0
            // For streaming: chunks should be 0, 1, 2, 3... (no gaps)
            for (let i = 0; i < sorted.length; i++) {
                if (sorted[i] !== i) {
                    return true; // Gap found
                }
            }

            return false; // All consecutive from 0
        } catch (error) {
            throw error;
        }
    }

    // Clean up chunk files after combining
    private async cleanupChunks(uploadSessionId: string): Promise<void> {
        try {
            const chunkDir = this.getChunkDir(uploadSessionId);

            if (!fs.existsSync(chunkDir)) {
                return;
            }

            const files = await readdir(chunkDir);

            for (const file of files) {
                const filePath = path.join(chunkDir, file);
                await unlink(filePath);
            }

            // Remove the directory
            fs.rmdirSync(chunkDir);
        } catch (error) {
            console.error('Error cleaning up chunks:', error);
            // Don't throw, cleanup is best effort
        }
    }

    // Cleanup expired uploads (to be called by cron job or scheduled task)
    async cleanupExpiredUploads(): Promise<number> {
        try {
            const now = new Date();

            // Find expired sessions that haven't been cleaned up
            const expiredSessions = await ChunkUpload.find({
                status: { $in: ['uploading', 'combining'] },
                expiresAt: { $lt: now }
            });

            let cleanedCount = 0;

            for (const session of expiredSessions) {
                // Clean up chunk files
                await this.cleanupChunks(session.uploadSessionId);

                // Update status
                session.status = 'expired';
                await session.save();

                cleanedCount++;
            }

            return cleanedCount;
        } catch (error) {
            console.error('Error cleaning up expired uploads:', error);
            throw error;
        }
    }

    // Cancel an upload session
    async cancelUpload(uploadSessionId: string): Promise<void> {
        try {
            const session = await ChunkUpload.findOne({ uploadSessionId });

            if (!session) {
                throw new Error('Upload session not found');
            }

            // Clean up chunks
            await this.cleanupChunks(uploadSessionId);

            // Update status
            session.status = 'failed';
            session.error = 'Upload cancelled by user';
            await session.save();
        } catch (error) {
            throw error;
        }
    }
}

export const chunkUploadService = new ChunkUploadService();
