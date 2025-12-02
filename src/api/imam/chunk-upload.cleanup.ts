import { chunkUploadService } from './chunk-upload.service';

/**
 * Cleanup expired chunk upload sessions
 * This should be run periodically (e.g., via cron job or scheduled task)
 */
export async function cleanupExpiredUploads(): Promise<void> {
    try {
        console.log('Starting cleanup of expired chunk uploads...');
        const cleanedCount = await chunkUploadService.cleanupExpiredUploads();
        console.log(`Cleanup completed: ${cleanedCount} expired uploads cleaned up`);
    } catch (error) {
        console.error('Error during cleanup:', error);
        throw error;
    }
}

/**
 * Start periodic cleanup (runs every 6 hours)
 */
export function startPeriodicCleanup(): void {
    const SIX_HOURS = 6 * 60 * 60 * 1000;

    // Run immediately on startup
    cleanupExpiredUploads().catch(err =>
        console.error('Initial cleanup failed:', err)
    );

    // Then run every 6 hours
    setInterval(() => {
        cleanupExpiredUploads().catch(err =>
            console.error('Scheduled cleanup failed:', err)
        );
    }, SIX_HOURS);

    console.log('Periodic cleanup of expired chunk uploads started (every 6 hours)');
}
