import multer, { StorageEngine } from 'multer';
import { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

interface UploadField {
    name: string;
    maxCount: number;
    allowedTypes?: string[];
    subpath?: string;
}

interface UploadOptions {
    path: string;
    fields: UploadField[];
    optionalCheck?: (req: Request) => Promise<boolean> | true; // Optional check function
    checkDuplicates?: boolean; // Flag to enable duplicate checking
}

// Store processed file hashes (in production, use Redis or database)
const processedFiles = new Set<string>();

const createUploadMiddleware = ({ path: uploadPath, fields, optionalCheck, checkDuplicates = true }: UploadOptions) => {
    // Generate file hash for duplicate detection
    const generateFileHash = (buffer: Buffer): string => {
        return crypto.createHash('sha256').update(buffer).digest('hex');
    };

    // Ensure upload directory exists
    const ensureDirectoryExists = (dirPath: string) => {
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }
    };

    const storage: StorageEngine = multer.memoryStorage(); // Use memory storage for hash checking first

    const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
        // console.log(`🔍 File filter check: ${file.fieldname} - ${file.mimetype}`);

        const field = fields.find(field => field.name === file.fieldname);
        if (!field) {
            // console.log(`❌ Invalid field: ${file.fieldname}`);
            cb(new Error('Invalid field'));
            return;

        }
        console.log(`🔍 Validating file for field: ${file.fieldname} (${file.mimetype})`);
        
        if (field.allowedTypes && !field.allowedTypes.includes(file.mimetype)) {
            // console.log(`❌ File type not allowed: ${file.mimetype} for field ${file.fieldname}`);
            cb(new Error(`File type not allowed for ${file.fieldname}`));
        } else {
            // console.log(`✅ File accepted: ${file.originalname}`);
            cb(null, true);
        }
    };

    const multerConfig = {
        storage,
        fileFilter,
        limits: {
            fileSize: 100 * 1024 * 1024 // 25MB limit for Whisper compatibility
        }
    };

    const uploadMiddleware = fields
        ? multer(multerConfig).fields(fields.map(field => ({ name: field.name, maxCount: field.maxCount })))
        : multer(multerConfig).any();

    return async (req: Request, res: Response, next: NextFunction) => {
        // console.log(`📥 Upload middleware started`);
        // console.log(`🔧 Check duplicates: ${checkDuplicates}`);
        // console.log(`📊 Currently processed files: ${processedFiles.size}`);

        try {
            if (optionalCheck) {
                // console.log(`🔍 Running optional check...`);
                const isAllowed = await optionalCheck(req);
                if (!isAllowed) {
                    // console.log(`❌ Optional check failed`);
                    return res.status(400).json({ message: 'Record not found or validation failed.' });
                }
                // console.log(`✅ Optional check passed`);
            }

            uploadMiddleware(req, res, async (err) => {
                if (err) {
                    // console.log(`❌ Multer error:`, err.message);
                    return next(err);
                }

                // console.log(`📁 Files received:`, req.files ? Object.keys(req.files) : 'none');

                // Make files optional
                if (!req.files) {
                    // console.log(`ℹ️ No files uploaded, continuing...`);
                    return next();
                }

                req.body.uploadedFiles = {};

                // Process uploaded files and store their paths
                try {
                    for (const field of fields) {
                        const files = (req.files as { [fieldname: string]: Express.Multer.File[] })[field.name] || [];
                        // console.log(`📂 Processing field "${field.name}": ${files.length} files`);

                        if (files.length > 0) {
                            const processedFilePaths: string[] = [];

                            for (const file of files) {
                                // console.log(`🔍 Processing file: ${file.originalname} (${file.size} bytes)`);

                                // Check for duplicates if enabled
                                // if (checkDuplicates) {
                                //     const fileHash = generateFileHash(file.buffer);
                                //     // console.log(`🔐 File hash: ${fileHash.substring(0, 16)}...`);

                                //     if (processedFiles.has(fileHash)) {
                                //         // console.log(`❌ DUPLICATE DETECTED for file: ${file.originalname}`);
                                //         return res.status(400).json({
                                //             message: `File "${file.originalname}" has already been processed.`,
                                //             error: 'DUPLICATE_FILE',
                                //             fileHash: fileHash.substring(0, 16) + '...'
                                //         });
                                //     }

                                //     // Add to processed files set
                                //     processedFiles.add(fileHash);
                                //     // console.log(`✅ File hash added to processed set. Total: ${processedFiles.size}`);
                                // } else {
                                //     // console.log(`ℹ️ Duplicate checking disabled`);
                                // }

                                // Generate file path and save to disk
                                const subpath = field.subpath || '';
                                const fullPath = path.join(uploadPath, subpath);
                                ensureDirectoryExists(fullPath);

                                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                                const extension = path.extname(file.originalname);
                                const baseName = path.basename(file.originalname, extension);
                                const filename = `${baseName}-${uniqueSuffix}${extension}`;
                                const filePath = path.join(fullPath, filename);

                                // console.log(`💾 Saving file to: ${filePath}`);

                                // Write file to disk
                                fs.writeFileSync(filePath, file.buffer);
                                processedFilePaths.push(filePath);
                                // console.log(`✅ File saved successfully`);
                            }

                            // Store file paths in request body
                            if (field.maxCount === 1) {
                                req.body.uploadedFiles[field.name] = processedFilePaths[0];
                            } else {
                                req.body.uploadedFiles[field.name] = processedFilePaths;
                            }
                        }
                    }

                    // console.log(`🎉 All files processed successfully`);
                    // console.log(`📋 Uploaded files:`, req.body.uploadedFiles);
                    next();
                } catch (fileError) {
                    // console.log(`❌ File processing error:`, fileError);
                    next(fileError);
                }
            });
        } catch (error) {
            // console.log(`❌ General error:`, error);
            next(error);
        }
    };
};

// Function to clear processed files cache (useful for testing or manual cleanup)
export const clearProcessedFilesCache = () => {
    // console.log(`🧹 Clearing processed files cache (${processedFiles.size} files)`);
    processedFiles.clear();
};

// Function to check if a file hash exists in processed files
export const isFileProcessed = (fileHash: string): boolean => {
    return processedFiles.has(fileHash);
};

// Function to get current processed files count
export const getProcessedFilesCount = (): number => {
    return processedFiles.size;
};

// Function to get all processed file hashes (for debugging)
export const getProcessedFileHashes = (): string[] => {
    return Array.from(processedFiles);
};

export default createUploadMiddleware;