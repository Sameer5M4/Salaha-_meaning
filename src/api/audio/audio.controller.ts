import { Request, Response } from 'express';
import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';

// Set FFmpeg path - will try to use system FFmpeg or you can install @ffmpeg-installer/ffmpeg
try {
    const ffmpegPath = require('@ffmpeg-installer/ffmpeg');
    ffmpeg.setFfmpegPath(ffmpegPath.path);
} catch (error) {
    console.log('Using system FFmpeg installation');
}

interface AudioFileInfo {
    filename: string;
    format: string;
    duration: number;
    bitrate: string;
    codec: string;
    sampleRate: number;
    channels: number;
    size: number;
    path: string;
    createdAt: Date;
    modifiedAt: Date;
}

interface ConversionOptions {
    format: 'mp3' | 'aac' | 'opus' | 'wav' | 'flac' | 'm4a' | 'ogg';
    bitrate?: string;
    sampleRate?: number;
    channels?: number;
    quality?: 'low' | 'medium' | 'high' | 'best';
}

class AudioController {

    constructor() {
        this.ensureDirectories();
    }

    private async ensureDirectories(): Promise<void> {
        try {
            await fs.mkdir('./uploads/audio', { recursive: true });
            await fs.mkdir('./output/audio', { recursive: true });
        } catch (error) {
            console.error('Error creating directories:', error);
        }
    }

    // Get detailed information about an audio file
    private async getFileInfoHelper(filePath: string): Promise<AudioFileInfo> {
        return new Promise((resolve, reject) => {
            ffmpeg.ffprobe(filePath, async (err, metadata) => {
                if (err) {
                    reject(new Error(`FFprobe error: ${err.message}`));
                    return;
                }

                try {
                    const stats = await fs.stat(filePath);
                    const audioStream = metadata.streams.find(s => s.codec_type === 'audio');

                    if (!audioStream) {
                        reject(new Error('No audio stream found in file'));
                        return;
                    }

                    const fileInfo: AudioFileInfo = {
                        filename: path.basename(filePath),
                        format: metadata.format.format_name || 'unknown',
                        duration: parseFloat(String(metadata.format.duration || '0')),
                        bitrate: String(metadata.format.bit_rate || audioStream.bit_rate || 'unknown'),
                        codec: audioStream.codec_name || 'unknown',
                        sampleRate: audioStream.sample_rate || 0,
                        channels: audioStream.channels || 0,
                        size: stats.size,
                        path: filePath,
                        createdAt: stats.birthtime,
                        modifiedAt: stats.mtime
                    };

                    resolve(fileInfo);
                } catch (error) {
                    reject(new Error(`File stat error: ${error}`));
                }
            });
        });
    }

    // Convert audio file to specified format
    private async convertAudioHelper(
        inputPath: string,
        outputPath: string,
        options: ConversionOptions
    ): Promise<{ success: boolean; outputPath: string; fileInfo?: AudioFileInfo }> {
        return new Promise((resolve, reject) => {
            let command = ffmpeg(inputPath);

            // Set audio codec based on format
            switch (options.format) {
                case 'mp3':
                    command = command.audioCodec('libmp3lame');
                    break;
                case 'aac':
                case 'm4a':
                    command = command.audioCodec('aac');
                    break;
                case 'opus':
                    command = command.audioCodec('libopus');
                    break;
                case 'wav':
                    command = command.audioCodec('pcm_s16le');
                    break;
                case 'flac':
                    command = command.audioCodec('flac');
                    break;
                case 'ogg':
                    command = command.audioCodec('libvorbis');
                    break;
            }

            // Set quality/bitrate
            if (options.bitrate) {
                command = command.audioBitrate(options.bitrate);
            } else if (options.quality) {
                const qualityMap = {
                    low: '64k',
                    medium: '128k',
                    high: '192k',
                    best: '320k'
                };
                command = command.audioBitrate(qualityMap[options.quality]);
            }

            // Set sample rate
            if (options.sampleRate) {
                command = command.audioFrequency(options.sampleRate);
            }

            // Set channels
            if (options.channels) {
                command = command.audioChannels(options.channels);
            }

            command
                .output(outputPath)
                .on('start', (commandLine) => {
                    console.log('FFmpeg command:', commandLine);
                })
                .on('progress', (progress) => {
                    console.log(`Processing: ${progress.percent?.toFixed(2)}% done`);
                })
                .on('end', async () => {
                    try {
                        const fileInfo = await this.getFileInfoHelper(outputPath);
                        resolve({
                            success: true,
                            outputPath,
                            fileInfo
                        });
                    } catch (error) {
                        resolve({
                            success: true,
                            outputPath
                        });
                    }
                })
                .on('error', (err) => {
                    reject(new Error(`Conversion error: ${err.message}`));
                })
                .run();
        });
    }

    // Upload audio file and get details
    async uploadAudio(req: Request, res: Response): Promise<void> {
        try {
        console.log('Received file:', req.file);
            if (!req.file) {
                res.status(400).json({
                    success: false,
                    message: 'No audio file uploaded'
                });
                return;
            }

            const fileInfo = await this.getFileInfoHelper(req.file.path);

            res.json({
                success: true,
                message: 'File uploaded successfully',
                data: {
                    uploadInfo: {
                        originalName: req.file.originalname,
                        filename: req.file.filename,
                        size: req.file.size,
                        mimetype: req.file.mimetype,
                        path: req.file.path
                    },
                    audioInfo: fileInfo
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error processing audio file',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Get detailed info about an audio file
    async getFileInfo(req: Request, res: Response): Promise<void> {
        try {
            const { filename } = req.params;
            const filePath = path.join('./uploads/audio', filename);

            const fileInfo = await this.getFileInfoHelper(filePath);

            res.json({
                success: true,
                data: fileInfo
            });
        } catch (error) {
            res.status(404).json({
                success: false,
                message: 'File not found or unable to process',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Get list of all audio files
    async getAllFiles(req: Request, res: Response): Promise<void> {
        try {
            const files = await fs.readdir('./uploads/audio');
            const audioExtensions = ['.mp3', '.wav', '.flac', '.aac', '.m4a', '.ogg', '.opus', '.amr', '.3gp'];

            const audioFiles = files.filter(file =>
                audioExtensions.includes(path.extname(file).toLowerCase())
            );

            const fileInfoPromises = audioFiles.map(file =>
                this.getFileInfoHelper(path.join('./uploads/audio', file))
            );

            const results = await Promise.allSettled(fileInfoPromises);

            const filesInfo = results
                .filter((result): result is PromiseFulfilledResult<AudioFileInfo> =>
                    result.status === 'fulfilled'
                )
                .map(result => result.value);

            res.json({
                success: true,
                count: filesInfo.length,
                data: filesInfo
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error retrieving files',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Convert audio to custom format
    async convertAudio(req: Request, res: Response): Promise<void> {
        try {
            const { filename, format, quality, bitrate, sampleRate, channels } = req.body;

            if (!filename || !format) {
                res.status(400).json({
                    success: false,
                    message: 'Filename and format are required'
                });
                return;
            }

            const inputPath = path.join('./uploads/audio', filename);
            const outputFilename = `${path.parse(filename).name}_converted.${format}`;
            const outputPath = path.join('./output/audio', outputFilename);

            const options: ConversionOptions = {
                format,
                ...(quality && { quality }),
                ...(bitrate && { bitrate }),
                ...(sampleRate && { sampleRate }),
                ...(channels && { channels })
            };

            const result = await this.convertAudioHelper(inputPath, outputPath, options);

            res.json({
                success: true,
                message: 'Conversion completed',
                data: {
                    originalFile: filename,
                    convertedFile: outputFilename,
                    outputPath: result.outputPath,
                    fileInfo: result.fileInfo
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Conversion failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Convert to WhatsApp format (Opus)
    async convertToWhatsApp(req: Request, res: Response): Promise<void> {
        try {
            const { filename } = req.body;

            if (!filename) {
                res.status(400).json({
                    success: false,
                    message: 'Filename is required'
                });
                return;
            }

            const inputPath = path.join('./uploads/audio', filename);
            const outputFilename = `${path.parse(filename).name}_whatsapp.opus`;
            const outputPath = path.join('./output/audio', outputFilename);

            const result = await this.convertAudioHelper(inputPath, outputPath, {
                format: 'opus',
                bitrate: '32k',
                sampleRate: 48000,
                channels: 1
            });

            res.json({
                success: true,
                message: 'WhatsApp conversion completed',
                data: {
                    originalFile: filename,
                    convertedFile: outputFilename,
                    outputPath: result.outputPath,
                    fileInfo: result.fileInfo,
                    optimizedFor: 'WhatsApp (Opus, 32k, 48kHz, Mono)'
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'WhatsApp conversion failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Convert to Zoom format (M4A)
    async convertToZoom(req: Request, res: Response): Promise<void> {
        try {
            const { filename } = req.body;

            if (!filename) {
                res.status(400).json({
                    success: false,
                    message: 'Filename is required'
                });
                return;
            }

            const inputPath = path.join('./uploads/audio', filename);
            const outputFilename = `${path.parse(filename).name}_zoom.m4a`;
            const outputPath = path.join('./output/audio', outputFilename);

            const result = await this.convertAudioHelper(inputPath, outputPath, {
                format: 'm4a',
                bitrate: '128k',
                sampleRate: 48000,
                channels: 1
            });

            res.json({
                success: true,
                message: 'Zoom conversion completed',
                data: {
                    originalFile: filename,
                    convertedFile: outputFilename,
                    outputPath: result.outputPath,
                    fileInfo: result.fileInfo,
                    optimizedFor: 'Zoom (M4A, 128k, 48kHz, Mono)'
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Zoom conversion failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Convert to React Native format (M4A)
    async convertToReactNative(req: Request, res: Response): Promise<void> {
        try {
            const { filename } = req.body;

            if (!filename) {
                res.status(400).json({
                    success: false,
                    message: 'Filename is required'
                });
                return;
            }

            const inputPath = path.join('./uploads/audio', filename);
            const outputFilename = `${path.parse(filename).name}_rn.m4a`;
            const outputPath = path.join('./output/audio', outputFilename);

            const result = await this.convertAudioHelper(inputPath, outputPath, {
                format: 'm4a',
                bitrate: '64k',
                sampleRate: 22050,
                channels: 1
            });

            res.json({
                success: true,
                message: 'React Native conversion completed',
                data: {
                    originalFile: filename,
                    convertedFile: outputFilename,
                    outputPath: result.outputPath,
                    fileInfo: result.fileInfo,
                    optimizedFor: 'React Native (M4A, 64k, 22kHz, Mono)'
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'React Native conversion failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Compress audio file
    async compressAudio(req: Request, res: Response): Promise<void> {
        try {
            const { filename, level = 'medium' } = req.body;

            if (!filename) {
                res.status(400).json({
                    success: false,
                    message: 'Filename is required'
                });
                return;
            }

            const inputPath = path.join('./uploads/audio', filename);
            const outputFilename = `${path.parse(filename).name}_compressed.m4a`;
            const outputPath = path.join('./output/audio', outputFilename);

            const compressionSettings = {
                light: { bitrate: '96k', sampleRate: 44100 },
                medium: { bitrate: '64k', sampleRate: 22050 },
                heavy: { bitrate: '32k', sampleRate: 16000 }
            };

            const settings = compressionSettings[level as keyof typeof compressionSettings];

            const originalStats = await fs.stat(inputPath);
            const result = await this.convertAudioHelper(inputPath, outputPath, {
                format: 'm4a',
                bitrate: settings.bitrate,
                sampleRate: settings.sampleRate,
                channels: 1
            });

            if (result.success) {
                const compressedStats = await fs.stat(outputPath);
                const compressionRatio = ((1 - compressedStats.size / originalStats.size) * 100).toFixed(2);

                res.json({
                    success: true,
                    message: 'Compression completed',
                    data: {
                        originalFile: filename,
                        compressedFile: outputFilename,
                        originalSize: originalStats.size,
                        compressedSize: compressedStats.size,
                        compressionRatio: `${compressionRatio}%`,
                        level: level,
                        sizeSaved: `${((originalStats.size - compressedStats.size) / 1024 / 1024).toFixed(2)} MB`
                    }
                });
            }
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Compression failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Extract audio from video
    async extractAudioFromVideo(req: Request, res: Response): Promise<void> {
        try {
            if (!req.file) {
                res.status(400).json({
                    success: false,
                    message: 'No video file uploaded'
                });
                return;
            }

            const filename = path.parse(req.file.originalname).name;
            const outputFilename = `${filename}_audio.m4a`;
            const outputPath = path.join('./output/audio', outputFilename);

            return new Promise((resolve, reject) => {
                ffmpeg(req.file!.path)
                    .noVideo()
                    .audioCodec('aac')
                    .audioBitrate('128k')
                    .output(outputPath)
                    .on('end', async () => {
                        try {
                            const fileInfo = await this.getFileInfoHelper(outputPath);
                            res.json({
                                success: true,
                                message: 'Audio extracted successfully',
                                data: {
                                    originalVideo: req.file!.originalname,
                                    extractedAudio: outputFilename,
                                    outputPath: outputPath,
                                    fileInfo: fileInfo
                                }
                            });
                            resolve();
                        } catch (error) {
                            res.json({
                                success: true,
                                message: 'Audio extracted successfully',
                                data: {
                                    originalVideo: req.file!.originalname,
                                    extractedAudio: outputFilename,
                                    outputPath: outputPath
                                }
                            });
                            resolve();
                        }
                    })
                    .on('error', (err) => {
                        res.status(500).json({
                            success: false,
                            message: 'Audio extraction failed',
                            error: err.message
                        });
                        reject(err);
                    })
                    .run();
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Audio extraction failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Batch convert multiple files
    async batchConvert(req: Request, res: Response): Promise<void> {
        try {
            const { inputDir, outputDir, format, quality, bitrate, sampleRate, channels } = req.body;

            if (!inputDir || !outputDir || !format) {
                res.status(400).json({
                    success: false,
                    message: 'Input directory, output directory, and format are required'
                });
                return;
            }

            const files = await fs.readdir(inputDir);
            const audioExtensions = ['.mp3', '.wav', '.flac', '.aac', '.m4a', '.ogg', '.opus', '.amr', '.3gp'];

            const audioFiles = files.filter(file =>
                audioExtensions.includes(path.extname(file).toLowerCase())
            );

            const results = [];
            let success = 0;
            let failed = 0;

            const options: ConversionOptions = {
                format,
                ...(quality && { quality }),
                ...(bitrate && { bitrate }),
                ...(sampleRate && { sampleRate }),
                ...(channels && { channels })
            };

            for (const file of audioFiles) {
                try {
                    const inputPath = path.join(inputDir, file);
                    const filename = path.parse(file).name;
                    const outputPath = path.join(outputDir, `${filename}.${format}`);

                    const result = await this.convertAudioHelper(inputPath, outputPath, options);

                    if (result.success) {
                        success++;
                    } else {
                        failed++;
                    }

                    results.push({
                        input: file,
                        output: result.outputPath,
                        success: result.success
                    });
                } catch (error) {
                    failed++;
                    results.push({
                        input: file,
                        error: error instanceof Error ? error.message : 'Unknown error',
                        success: false
                    });
                }
            }

            res.json({
                success: true,
                message: 'Batch conversion completed',
                data: {
                    totalFiles: success + failed,
                    successfulConversions: success,
                    failedConversions: failed,
                    successRate: `${((success / (success + failed)) * 100).toFixed(2)}%`,
                    results: results
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Batch conversion failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    // Get audio duration only
    async getDuration(req: Request, res: Response): Promise<void> {
        try {
            const { filename } = req.params;
            const filePath = path.join('./uploads/audio', filename);

            return new Promise((resolve, reject) => {
                ffmpeg.ffprobe(filePath, (err, metadata) => {
                    if (err) {
                        res.status(404).json({
                            success: false,
                            message: 'File not found or unable to get duration',
                            error: err.message
                        });
                        reject(err);
                        return;
                    }

                    const duration = parseFloat(String(metadata?.format?.duration || '0'));
                    const minutes = Math.floor(duration / 60);
                    const seconds = Math.floor(duration % 60);

                    res.json({
                        success: true,
                        data: {
                            filename,
                            duration: duration,
                            formattedDuration: `${minutes}:${seconds.toString().padStart(2, '0')}`,
                            durationInSeconds: duration,
                            durationInMinutes: (duration / 60).toFixed(2)
                        }
                    });
                    resolve();
                });
            });
        } catch (error) {
            res.status(404).json({
                success: false,
                message: 'File not found or unable to get duration',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
}

export const audioController = new AudioController();