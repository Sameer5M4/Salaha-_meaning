import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';

// Set FFmpeg path
try {
    const ffmpegPath = require('@ffmpeg-installer/ffmpeg');
    ffmpeg.setFfmpegPath(ffmpegPath.path);
} catch (error) {
    console.log('Using system FFmpeg installation');
}

// Type definitions for FFmpeg
interface FFmpegMetadata {
    format: {
        format_name?: string;
        duration?: string | number;
        bit_rate?: string | number;
    };
    streams: Array<{
        codec_type?: string;
        codec_name?: string;
        bit_rate?: string | number;
        sample_rate?: number;
        channels?: number;
    }>;
}

interface FFmpegProgress {
    percent?: number;
}

export interface AudioFileInfo {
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

export interface ConversionOptions {
    format: 'mp3' | 'aac' | 'opus' | 'wav' | 'flac' | 'm4a' | 'ogg';
    bitrate?: string;
    sampleRate?: number;
    channels?: number;
    quality?: 'low' | 'medium' | 'high' | 'best';
}

export interface TrimOptions {
    startTime?: number; // in seconds
    duration?: number;  // in seconds
    endTime?: number;   // in seconds
}

export interface AudioProcessingResult {
    success: boolean;
    outputPath: string;
    fileInfo?: AudioFileInfo;
    originalSize?: number;
    processedSize?: number;
    compressionRatio?: string;
    processingTime?: number;
}

export class AudioService {
    private readonly defaultUploadsDir: string;
    private readonly defaultOutputDir: string;

    constructor(uploadsDir = './uploads/audio', outputDir = './imam/trimmed-audio') {
        this.defaultUploadsDir = uploadsDir;
        this.defaultOutputDir = outputDir;
        this.ensureDirectories();
    }

    private async ensureDirectories(): Promise<void> {
        try {
            await fs.mkdir(this.defaultUploadsDir, { recursive: true });
            await fs.mkdir(this.defaultOutputDir, { recursive: true });
        } catch (error) {
            console.error('Error creating directories:', error);
        }
    }

    /**
     * Get detailed information about an audio file
     */
    async getFileInfo(filePath: string): Promise<AudioFileInfo> {
        return new Promise((resolve, reject) => {
            ffmpeg.ffprobe(filePath, async (err: any, metadata: FFmpegMetadata) => {
                if (err) {
                    reject(new Error(`FFprobe error: ${err.message}`));
                    return;
                }

                try {
                    const stats = await fs.stat(filePath);
                    const audioStream = metadata.streams.find((s: any) => s.codec_type === 'audio');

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

    /**
     * Get audio duration only
     */
    async getDuration(filePath: string): Promise<number> {
        return new Promise((resolve, reject) => {
            ffmpeg.ffprobe(filePath, (err: any, metadata: FFmpegMetadata) => {
                if (err) {
                    reject(new Error(`Duration probe error: ${err.message}`));
                    return;
                }
                resolve(parseFloat(String(metadata?.format?.duration || '0')));
            });
        });
    }

    /**
     * Convert audio file to specified format
     */
    async convertAudio(
        inputPath: string,
        outputPath: string,
        options: ConversionOptions
    ): Promise<AudioProcessingResult> {
        const startTime = Date.now();
        const originalStats = await fs.stat(inputPath);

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
                .on('start', (commandLine: string) => {
                    console.log('FFmpeg command:', commandLine);
                })
                .on('progress', (progress: FFmpegProgress) => {
                    console.log(`Processing: ${progress.percent?.toFixed(2)}% done`);
                })
                .on('end', async () => {
                    try {
                        const processedStats = await fs.stat(outputPath);
                        const fileInfo = await this.getFileInfo(outputPath);
                        const processingTime = Date.now() - startTime;
                        const compressionRatio = ((1 - processedStats.size / originalStats.size) * 100).toFixed(2);

                        resolve({
                            success: true,
                            outputPath,
                            fileInfo,
                            originalSize: originalStats.size,
                            processedSize: processedStats.size,
                            compressionRatio: `${compressionRatio}%`,
                            processingTime
                        });
                    } catch (error) {
                        resolve({
                            success: true,
                            outputPath,
                            processingTime: Date.now() - startTime
                        });
                    }
                })
                .on('error', (err: any) => {
                    reject(new Error(`Conversion error: ${err.message}`));
                })
                .run();
        });
    }

    /**
     * Trim audio to specified duration or time range
     * NEW FUNCTION: Trim to first 15 minutes
     */
    async trimAudio(
        inputPath: string,
        outputPath: string,
        options: TrimOptions = {}
    ): Promise<AudioProcessingResult> {
        const startTime = Date.now();
        const originalStats = await fs.stat(inputPath);

        // Default to first 15 minutes (900 seconds) if no options provided
        const trimOptions = {
            startTime: options.startTime || 0,
            duration: options.duration || 900, // 15 minutes = 900 seconds
            ...options
        };

        return new Promise((resolve, reject) => {
            let command = ffmpeg(inputPath);

            // Set start time
            if (trimOptions.startTime && trimOptions.startTime > 0) {
                command = command.seekInput(trimOptions.startTime);
            }

            // Set duration or end time
            if (trimOptions.duration) {
                command = command.duration(trimOptions.duration);
            } else if (trimOptions.endTime) {
                const duration = trimOptions.endTime - (trimOptions.startTime || 0);
                command = command.duration(duration);
            }

            command
                .output(outputPath)
                .on('start', (commandLine: string) => {
                    console.log('FFmpeg trim command:', commandLine);
                })
                .on('progress', (progress: FFmpegProgress) => {
                    console.log(`Trimming: ${progress.percent?.toFixed(2)}% done`);
                })
                .on('end', async () => {
                    try {
                        const processedStats = await fs.stat(outputPath);
                        const fileInfo = await this.getFileInfo(outputPath);
                        const processingTime = Date.now() - startTime;
                        const compressionRatio = ((1 - processedStats.size / originalStats.size) * 100).toFixed(2);

                        resolve({
                            success: true,
                            outputPath,
                            fileInfo,
                            originalSize: originalStats.size,
                            processedSize: processedStats.size,
                            compressionRatio: `${compressionRatio}%`,
                            processingTime
                        });
                    } catch (error) {
                        resolve({
                            success: true,
                            outputPath,
                            processingTime: Date.now() - startTime
                        });
                    }
                })
                .on('error', (err: any) => {
                    reject(new Error(`Trim error: ${err.message}`));
                })
                .run();
        });
    }

    /**
     * Trim audio to first 15 minutes only (convenience method)
     */
    async trimToFifteenMinutes(
        inputPath: string,
        outputPath?: string
    ): Promise<AudioProcessingResult> {
        const outputFilePath = outputPath || this.generateTrimmedFilePath(inputPath);

        return this.trimAudio(inputPath, outputFilePath, {
            startTime: 0,
            duration: 660 // 15 minutes = 900 seconds
        });
    }

    /**
     * Convert to WhatsApp format (Opus)
     */
    async convertToWhatsApp(
        inputPath: string,
        outputPath?: string
    ): Promise<AudioProcessingResult> {
        const outputFilePath = outputPath || this.generateOutputPath(inputPath, 'whatsapp', 'opus');

        return this.convertAudio(inputPath, outputFilePath, {
            format: 'opus',
            bitrate: '32k',
            sampleRate: 48000,
            channels: 1
        });
    }

    /**
     * Convert to Zoom format (M4A)
     */
    async convertToZoom(
        inputPath: string,
        outputPath?: string
    ): Promise<AudioProcessingResult> {
        const outputFilePath = outputPath || this.generateOutputPath(inputPath, 'zoom', 'm4a');

        return this.convertAudio(inputPath, outputFilePath, {
            format: 'm4a',
            bitrate: '128k',
            sampleRate: 48000,
            channels: 1
        });
    }

    /**
     * Convert to React Native format (M4A)
     */
    async convertToReactNative(
        inputPath: string,
        outputPath?: string
    ): Promise<AudioProcessingResult> {
        const outputFilePath = outputPath || this.generateOutputPath(inputPath, 'rn', 'm4a');

        return this.convertAudio(inputPath, outputFilePath, {
            format: 'm4a',
            bitrate: '64k',
            sampleRate: 22050,
            channels: 1
        });
    }

    /**
     * Compress audio with different levels
     */
    async compressAudio(
        inputPath: string,
        compressionLevel: 'light' | 'medium' | 'heavy' = 'medium',
        outputPath?: string
    ): Promise<AudioProcessingResult> {
        const compressionSettings = {
            light: { bitrate: '96k', sampleRate: 44100 },
            medium: { bitrate: '64k', sampleRate: 22050 },
            heavy: { bitrate: '32k', sampleRate: 16000 }
        };

        const settings = compressionSettings[compressionLevel];
        const outputFilePath = outputPath || this.generateOutputPath(inputPath, 'compressed', 'm4a');

        return this.convertAudio(inputPath, outputFilePath, {
            format: 'm4a',
            bitrate: settings.bitrate,
            sampleRate: settings.sampleRate,
            channels: 1
        });
    }

    /**
     * Extract audio from video
     */
    async extractAudioFromVideo(
        videoPath: string,
        outputPath?: string
    ): Promise<AudioProcessingResult> {
        const startTime = Date.now();
        const outputFilePath = outputPath || this.generateOutputPath(videoPath, 'audio', 'm4a');

        return new Promise((resolve, reject) => {
            ffmpeg(videoPath)
                .noVideo()
                .audioCodec('aac')
                .audioBitrate('128k')
                .output(outputFilePath)
                .on('start', (commandLine: string) => {
                    console.log('FFmpeg extract command:', commandLine);
                })
                .on('progress', (progress: FFmpegProgress) => {
                    console.log(`Extracting: ${progress.percent?.toFixed(2)}% done`);
                })
                .on('end', async () => {
                    try {
                        const fileInfo = await this.getFileInfo(outputFilePath);
                        const processingTime = Date.now() - startTime;

                        resolve({
                            success: true,
                            outputPath: outputFilePath,
                            fileInfo,
                            processingTime
                        });
                    } catch (error) {
                        resolve({
                            success: true,
                            outputPath: outputFilePath,
                            processingTime: Date.now() - startTime
                        });
                    }
                })
                .on('error', (err: any) => {
                    reject(new Error(`Audio extraction error: ${err.message}`));
                })
                .run();
        });
    }

    /**
     * Batch process multiple files
     */
    async batchProcess(
        inputDir: string,
        outputDir: string,
        operation: 'convert' | 'compress' | 'trim',
        options?: ConversionOptions | 'light' | 'medium' | 'heavy' | TrimOptions
    ): Promise<{ success: number; failed: number; results: any[] }> {
        const files = await fs.readdir(inputDir);
        const audioExtensions = ['.mp3', '.wav', '.flac', '.aac', '.m4a', '.ogg', '.opus', '.amr', '.3gp'];

        const audioFiles = files.filter(file =>
            audioExtensions.includes(path.extname(file).toLowerCase())
        );

        const results = [];
        let success = 0;
        let failed = 0;

        for (const file of audioFiles) {
            try {
                const inputPath = path.join(inputDir, file);
                const filename = path.parse(file).name;
                let outputPath: string;
                let result: AudioProcessingResult;

                switch (operation) {
                    case 'convert':
                        const convOptions = options as ConversionOptions;
                        outputPath = path.join(outputDir, `${filename}.${convOptions.format}`);
                        result = await this.convertAudio(inputPath, outputPath, convOptions);
                        break;

                    case 'compress':
                        const compLevel = (options as string) || 'medium';
                        outputPath = path.join(outputDir, `${filename}_compressed.m4a`);
                        result = await this.compressAudio(inputPath, compLevel as any, outputPath);
                        break;

                    case 'trim':
                        const trimOptions = (options as TrimOptions) || { duration: 900 };
                        outputPath = path.join(outputDir, `${filename}_trimmed${path.extname(file)}`);
                        result = await this.trimAudio(inputPath, outputPath, trimOptions);
                        break;

                    default:
                        throw new Error(`Unknown operation: ${operation}`);
                }

                if (result.success) {
                    success++;
                } else {
                    failed++;
                }

                results.push({
                    input: file,
                    output: result.outputPath,
                    success: result.success,
                    processingTime: result.processingTime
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

        return { success, failed, results };
    }

    /**
     * Get all audio files info in a directory
     */
    async getAllFilesInfo(directory: string = this.defaultUploadsDir): Promise<AudioFileInfo[]> {
        try {
            const files = await fs.readdir(directory);
            const audioExtensions = ['.mp3', '.wav', '.flac', '.aac', '.m4a', '.ogg', '.opus', '.amr', '.3gp'];

            const audioFiles = files.filter(file =>
                audioExtensions.includes(path.extname(file).toLowerCase())
            );

            const fileInfoPromises = audioFiles.map(file =>
                this.getFileInfo(path.join(directory, file))
            );

            const results = await Promise.allSettled(fileInfoPromises);

            return results
                .filter((result): result is PromiseFulfilledResult<AudioFileInfo> =>
                    result.status === 'fulfilled'
                )
                .map(result => result.value);
        } catch (error) {
            console.error('Error reading directory:', error);
            return [];
        }
    }

    /**
     * Check if audio duration exceeds 15 minutes
     */
    async needsTrimming(filePath: string, maxDuration: number = 900): Promise<boolean> {
        try {
            const duration = await this.getDuration(filePath);
            return duration > maxDuration;
        } catch (error) {
            console.error('Error checking duration:', error);
            return false;
        }
    }

    /**
     * Process audio with automatic trimming if over 15 minutes
     */
    async processAudioWithTrimming(
        inputPath: string,
        outputPath?: string,
        conversionOptions?: ConversionOptions
    ): Promise<AudioProcessingResult> {
        const needsTrim = await this.needsTrimming(inputPath);

        if (needsTrim) {
            console.log('Audio exceeds 15 minutes, trimming...');
            const trimmedPath = outputPath || this.generateTrimmedFilePath(inputPath);
            const trimResult = await this.trimToFifteenMinutes(inputPath, trimmedPath);

            if (conversionOptions && trimResult.success) {
                console.log('Converting trimmed audio...');
                const convertedPath = this.generateOutputPath(trimmedPath, 'converted', conversionOptions.format);
                return this.convertAudio(trimmedPath, convertedPath, conversionOptions);
            }

            return trimResult;
        } else if (conversionOptions) {
            console.log('Audio within 15 minutes, converting only...');
            const convertedPath = outputPath || this.generateOutputPath(inputPath, 'converted', conversionOptions.format);
            return this.convertAudio(inputPath, convertedPath, conversionOptions);
        } else {
            // No processing needed
            const fileInfo = await this.getFileInfo(inputPath);
            return {
                success: true,
                outputPath: inputPath,
                fileInfo
            };
        }
    }

    // Helper methods
    private generateOutputPath(inputPath: string, suffix: string, extension: string): string {
        const parsed = path.parse(inputPath);
        const filename = `${parsed.name}_${suffix}.${extension}`;
        return path.join(this.defaultOutputDir, filename);
    }

    private generateTrimmedFilePath(inputPath: string): string {
        const parsed = path.parse(inputPath);
        const filename = `${parsed.name}_trimmed${parsed.ext}`;
        return path.join(this.defaultOutputDir, filename);
    }

    /**
     * Format duration from seconds to human readable format
     */
    formatDuration(seconds: number): string {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else {
            return `${minutes}:${secs.toString().padStart(2, '0')}`;
        }
    }

    /**
     * Format file size to human readable format
     */
    formatFileSize(bytes: number): string {
        const units = ['B', 'KB', 'MB', 'GB'];
        let size = bytes;
        let unitIndex = 0;

        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }

        return `${size.toFixed(2)} ${units[unitIndex]}`;
    }
}

// Export singleton instance
export default  new AudioService();

// Export class for custom instances
export { AudioService as AudioServiceClass };