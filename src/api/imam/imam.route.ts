import express, { Router } from 'express';
import ImamController from './imam.controller';
import auth from '../../common/middleware/auth';
import masjidAuth from '../../common/middleware/masjidAuth';
import { serverAuthMiddleware } from '../../common/middleware/serverAuth';
import { Request, Response, NextFunction, RequestHandler } from 'express';
import createUploadMiddleware from '../../common/middleware/uploadMiddleware';
import { upload } from './imam.upload';
import multer from 'multer';


class Masjid {
    private router: Router;
    private uploadMiddleware: RequestHandler;
    private preserveReqBody: RequestHandler;
    private chunkUploadMiddleware: multer.Multer;

    constructor() {
        this.router = express.Router();
        this.uploadMiddleware = this.createUploadMiddleware();
        this.preserveReqBody = this.createPreserveReqBodyMiddleware();
        this.chunkUploadMiddleware = this.createChunkUploadMiddleware();

    }

    private createUploadMiddleware(): RequestHandler {
        const uploadOptions = {
            path: 'imam', // specify the path for contest uploads
            fields: [
                {
                    name: 'audio', maxCount: 1, allowedTypes: [
                        'audio/mpeg',        // .mp3
                        'audio/mp4',         // .m4a, .aac
                        'audio/webm',        // .webm
                        'audio/ogg',         // .ogg
                        'audio/flac',        // .flac
                        'audio/x-flac',      // .flac (alternative MIME type)
                        'audio/aiff',        // .aiff
                        'audio/x-aiff',       // .aiff (alternative MIME type)
                        'audio/wav',
                        'audio/x-wav',
                        'audio/vnd.wave',
                        'application/octet-stream', // fallback for misconfigured clients
                        'audio/wave',
                        'audio/x-m4a'
                    ]
                },
            ]
        };

        return createUploadMiddleware(uploadOptions);
    }

    private createPreserveReqBodyMiddleware(): RequestHandler {
        return (req: Request, res: Response, next: NextFunction) => {
            const originalBody = { ...req.body };
            this.uploadMiddleware(req, res, (err) => {
                if (err) {
                    return next(err);
                }
                req.body = { ...originalBody, ...req.body }; // Merge preserved and new req.body
                next();
            });
        };
    }

    private createChunkUploadMiddleware(): multer.Multer {
        // For chunk uploads, we store in memory temporarily
        const storage = multer.memoryStorage();

        return multer({
            storage,
            limits: {
                fileSize: 10 * 1024 * 1024, // 10MB per chunk
            }
        });
    }

    private initializeRoute(): void {
        this.router.post('/login', ImamController.loginImam);  // Create Masjid
        this.router.post('/change-password', serverAuthMiddleware, ImamController.changePassword);
        this.router.post('/upload-audio', auth(['IMAM']), this.preserveReqBody, ImamController.processAudio);
        this.router.get('/valid-token', auth(['IMAM']), ImamController.isTokenValid);
        this.router.post('/notification', ImamController.sendNotification);
        // this.router.post('/analyze', ImamController.analyzeTranscription);
        this.router.post('/audio', auth(['IMAM']), upload.single('audio'), ImamController.processAudio4)
        this.router.post('/audio3', auth(['IMAM']), upload.single('audio'), ImamController.processAudio3)
        this.router.post('/audio4', auth(['IMAM']), upload.single('audio'), ImamController.processAudio4)
        this.router.post('/audio5', auth(['IMAM']), upload.single('audio'), ImamController.processAudio5)
        this.router.post('/audio6', masjidAuth(),upload.single('audio'), ImamController.processAudio6)
        // test api to send salah notification
        this.router.post('/test-notification', ImamController.testSalahNotification);

        // ==================== CHUNKED UPLOAD ROUTES ====================
        // Initialize chunked upload session
        this.router.post('/chunked-upload/init', auth(['IMAM']), ImamController.initChunkedUpload);

        // Upload individual chunk
        this.router.post('/chunked-upload/chunk', auth(['IMAM']), this.chunkUploadMiddleware.single('chunk'), ImamController.uploadChunk);

        // Finalize upload and process audio
        this.router.post('/chunked-upload/finalize', auth(['IMAM']), ImamController.finalizeChunkedUpload);

        // Get upload status (for resume capability)
        this.router.get('/chunked-upload/status/:uploadSessionId', auth(['IMAM']), ImamController.getChunkedUploadStatus);
        // Cancel upload
        this.router.post('/chunked-upload/cancel', auth(['IMAM']), ImamController.cancelChunkedUpload);
    }

    public getRoutes(): Router {
        this.initializeRoute();
        return this.router;
    }
}

export default new Masjid().getRoutes();
