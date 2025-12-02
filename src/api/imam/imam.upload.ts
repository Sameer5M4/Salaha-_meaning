// config/multer.config.ts
import multer, { FileFilterCallback, MulterError } from 'multer';
import { Request } from 'express';
import path from 'path';
import fs from 'fs';
import Imam from './imam.model';
import { Masjid } from "../masjid/masjid.model"
// Allowed audio file types
const ALLOWED_AUDIO_EXTENSIONS: string[] = [
    '.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.wma', '.webm', '.amr'
];

const ALLOWED_MIME_TYPES: string[] = [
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
];

// Enhanced file filter with TypeScript types
const fileFilter = (
    req: any,
    file: Express.Multer.File,
    cb: FileFilterCallback
): void => {
    console.log('File validation:', {
        originalname: file.originalname,
        mimetype: file.mimetype,
        fieldname: file.fieldname
    });

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        const error = new Error(
            `Invalid file type. Only audio files are allowed. Received: ${file.mimetype}. ` +
            `Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`
        ) as any;
        error.code = 'INVALID_MIME_TYPE';
        return cb(error);
    }

    // Validate file extension
    const fileExtension: string = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_AUDIO_EXTENSIONS.includes(fileExtension)) {
        const error = new Error(
            `Invalid file extension: ${fileExtension}. ` +
            `Allowed extensions: ${ALLOWED_AUDIO_EXTENSIONS.join(', ')}`
        ) as any;
        error.code = 'INVALID_EXTENSION';
        return cb(error);
    }

    // Validate filename length
    if (file.originalname.length > 255) {
        const error = new Error('Filename too long. Maximum 255 characters allowed.') as any;
        error.code = 'FILENAME_TOO_LONG';
        return cb(error);
    }

    // Check for potentially malicious patterns
    const suspiciousPatterns: RegExp[] = [
        /\.exe$/i, /\.bat$/i, /\.cmd$/i, /\.sh$/i, /\.php$/i
    ];

    if (suspiciousPatterns.some(pattern => pattern.test(file.originalname))) {
        const error = new Error('Suspicious file detected') as any;
        error.code = 'SUSPICIOUS_FILE';
        return cb(error);
    }

    cb(null, true);
};

// Storage configuration with async validation
const storage: multer.StorageEngine = multer.diskStorage({
    destination: async (
        req: any,
        file: Express.Multer.File,
        cb: (error: Error | null, destination: string) => void
    ): Promise<void> => {
        try {

            const { masjidId: imamId } = req.user;
            console.log("Request body", req.user)

            // Validate imamId format (MongoDB ObjectId)
            // const objectIdPattern = /^[0-9a-fA-F]{24}$/;
            // if (!imamId || !objectIdPattern.test(imamId)) {
            //     return cb(new Error('Invalid imam ID format'), '');
            // }

            // Check if imam exists and is active
            const imam: any | null = await Imam.findOne({ imamId }).lean();
            const masjid: any = await Masjid.findOne(
                { masjidId: imamId },
                { 'credits.available': 1 }
            ).lean();

            if (!imam) {
                return cb(new Error('Imam not found'), '');
            }

            if (!imam.isActive) {
                return cb(new Error('Imam is not active'), '');
            }
            if ((masjid.credits?.available || 0) < 1) {
                return cb(new Error('Insufficient credits to upload audio'), '');
            }

            // Store imam data for later use
            req.imam = imam;

            // Create date-based folder structure
            const date: string = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
            const uploadPath: string = path.join(process.cwd(), 'uploads', imamId, date);

            // Ensure directory exists
            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath, { recursive: true });
                console.log(`Created directory: ${uploadPath}`);
            }

            cb(null, uploadPath);
        } catch (error) {
            console.error('Storage destination error:', error);
            cb(error as Error, '');
        }
    },

    filename: (
        req: any,
        file: Express.Multer.File,
        cb: (error: Error | null, filename: string) => void
    ): void => {
        try {
            // Sanitize original filename
            const originalName: string = path
                .parse(file.originalname)
                .name
                .replace(/[^a-zA-Z0-9\-_]/g, '-')
                .substring(0, 50); // Limit length

            const extension: string = path.extname(file.originalname).toLowerCase();

            const filename: string = `${originalName}${extension}`;

            console.log(`Generated filename: ${filename}`);
            cb(null, filename);
        } catch (error) {
            console.error('Filename generation error:', error);
            cb(error as Error, '');
        }
    }
});

// Multer configuration
export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024, // 100MB
        files: 1,
        fieldSize: 1 * 1024 * 1024, // 1MB for field data
        fieldNameSize: 100,
        fields: 10
    }
});