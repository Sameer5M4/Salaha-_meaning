import express, { Router } from 'express';
import { audioController } from './audio.controller';
import multer from 'multer';
import path from 'path';
import { promises as fs } from 'fs';

// Ensure upload directory exists
const ensureUploadDir = async () => {
    try {
        await fs.mkdir('./uploads/audio', { recursive: true });
        await fs.mkdir('./output/audio', { recursive: true });
        console.log('Upload directories created/verified');
    } catch (error) {
        console.error('Error creating upload directories:', error);
    }
};

// Initialize directories
ensureUploadDir();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        console.log('Multer destination called');
        cb(null, './uploads/audio');
    },
    filename: (req, file, cb) => {
        console.log('Multer filename called for:', file.originalname);
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        console.log('Generated filename:', uniqueName);
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 100 * 1024 * 1024, // 100MB limit
    },
    fileFilter: (req, file, cb) => {
        console.log('File filter called for:', file.originalname, 'mimetype:', file.mimetype);
        
        const allowedTypes = [
            'audio/mpeg', 'audio/wav', 'audio/flac', 'audio/aac',
            'audio/m4a', 'audio/ogg', 'audio/opus', 'audio/amr',
            'video/mp4', 'video/avi', 'video/mov', 'audio/x-m4a',
            'audio/mp4', 'audio/vnd.wave'
        ];
        
        const allowedExtensions = /\.(mp3|wav|flac|aac|m4a|ogg|opus|amr|mp4|avi|mov)$/i;
        
        if (allowedTypes.includes(file.mimetype) || allowedExtensions.test(file.originalname)) {
            console.log('File accepted:', file.originalname);
            cb(null, true);
        } else {
            console.log('File rejected:', file.originalname, 'mimetype:', file.mimetype);
            cb(new Error(`Invalid file type. Only audio and video files are allowed. Received: ${file.mimetype}`));
        }
    }
});

class Audio {
    private router: Router;
    
    constructor() {
        this.router = express.Router();
    }
    
    private initializeRoute(): void {
        // Upload and file info routes - SIMPLIFIED FOR DEBUGGING
        this.router.post('/upload', upload.single('audio'), (req, res) => {
            console.log('=== UPLOAD ROUTE HIT ===');
            console.log('File:', req.file);
            console.log('Body:', req.body);
            console.log('Headers:', req.headers);
            console.log('======================');
            
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'No audio file uploaded',
                    debug: {
                        file: req.file,
                        files: req.files,
                        body: req.body,
                        contentType: req.get('content-type')
                    }
                });
            }
            
            // Call the controller method
            audioController.uploadAudio(req, res);
        });
        
        this.router.get('/info/:filename', audioController.getFileInfo.bind(audioController));
        this.router.get('/list', audioController.getAllFiles.bind(audioController));
        this.router.get('/duration/:filename', audioController.getDuration.bind(audioController));
        
        // Conversion routes
        this.router.post('/convert', audioController.convertAudio.bind(audioController));
        this.router.post('/convert/whatsapp', audioController.convertToWhatsApp.bind(audioController));
        this.router.post('/convert/zoom', audioController.convertToZoom.bind(audioController));
        this.router.post('/convert/react-native', audioController.convertToReactNative.bind(audioController));
        
        // Advanced operations
        this.router.post('/compress', audioController.compressAudio.bind(audioController));
        this.router.post('/extract-from-video', (req, res, next) => {
            upload.single('video')(req, res, (err) => {
                if (err) {
                    console.error('Multer error:', err);
                    return res.status(400).json({
                        success: false,
                        message: 'Video upload error',
                        error: err.message
                    });
                }
                audioController.extractAudioFromVideo(req, res);
            });
        });
        this.router.post('/batch-convert', audioController.batchConvert.bind(audioController));

        // Test route for debugging multer
        this.router.post('/test-upload', (req, res) => {
            console.log('=== TEST UPLOAD DEBUG ===');
            console.log('Headers:', req.headers);
            console.log('Content-Type:', req.get('content-type'));
            console.log('Body:', req.body);
            console.log('File:', req.file);
            console.log('Files:', req.files);
            console.log('========================');
            
            res.json({
                success: true,
                debug: {
                    headers: req.headers,
                    contentType: req.get('content-type'),
                    body: req.body,
                    file: req.file,
                    files: req.files,
                    hasMulter: !!upload
                }
            });
        });

        // Simple upload test with middleware
        this.router.post('/simple-upload', upload.single('audio'), (req, res) => {
            console.log('=== SIMPLE UPLOAD ===');
            console.log('File received:', req.file);
            console.log('====================');
            
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'No file received in simple upload test'
                });
            }
            
            res.json({
                success: true,
                message: 'File received successfully',
                file: req.file
            });
        });
    }

    public getRoutes(): Router {
        this.initializeRoute();
        return this.router;
    }
}

export default new Audio().getRoutes();