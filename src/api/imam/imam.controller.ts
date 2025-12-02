import { Request, Response } from 'express';
import { imamService } from './imam.service';
import response from '../../common/utils/response';
import { openaiService } from '../salah-meaning/openai.service';
import { openaiService2 } from '../salah-meaning/openai2.service';
import QuranVerseService from '../quran-verses/quran-verses.service';
import SalahHistoryService from '../salah-history/salah-history.service';
import security from '../../common/utils/security';
import { masjidService } from '../masjid/masjid.service';
import { firebaseService } from '../firebase/firebase.service';
import { sendPushyNotification } from '../../common/utils/pushy';
import { googleAIService } from '../salah-meaning/google.service';
// import { OpenAIService, openaiService2 } from '../salah-meaning/openai2.service';
import { claudeService } from '../salah-meaning/claud.service';
import AudioService from '../audio/audio.service';
import salahTransactionService from '../salah-transaction/salah-transaction.service';
import { NotificationApi } from '../../common/utils/HttpClient';
import { chunkUploadService } from './chunk-upload.service';
import ProcessLogService from './process-log.service';
import { ILogStage } from './process-log.model';

class ImamController {
    // Create a new imam
    async createImam(req: Request, res: Response) {
        try {
            const imam = await imamService.createImam(req.body);
            return res.status(201).json(
                response('Imam created successfully', true, 201, 1, imam)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get all imams
    async getAllImams(req: Request, res: Response) {
        try {
            const selectBox = req.query.selectBox === 'true';
            const imams = await imamService.getAllImams(selectBox);
            return res.status(200).json(
                response('Imams fetched successfully', true, 200, 1, imams)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get imam by ID (_id)
    async getImamById(req: Request, res: Response) {
        try {
            const imam = await imamService.getImamById(req.params.id);
            if (!imam) {
                return res.status(404).json(
                    response('Imam not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Imam fetched successfully', true, 200, 1, imam)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get imam by imamId
    async getImamByImamId(req: Request, res: Response) {
        try {
            const imam = await imamService.getImamByImamId(req.params.imamId);
            if (!imam) {
                return res.status(404).json(
                    response('Imam not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Imam fetched successfully', true, 200, 1, imam)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get imams by masjidId
    async getImamsByMasjidId(req: Request, res: Response) {
        try {
            const imams = await imamService.getImamsByMasjidId(req.params.masjidId);
            return res.status(200).json(
                response('Imams fetched successfully', true, 200, 1, imams)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Update imam
    async updateImam(req: Request, res: Response) {
        try {
            const imam = await imamService.updateImam(req.params.id, req.body);
            if (!imam) {
                return res.status(404).json(
                    response('Imam not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Imam updated successfully', true, 200, 1, imam)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Delete imam
    async deleteImam(req: Request, res: Response) {
        try {
            const result = await imamService.deleteImam(req.params.id);
            return res.status(200).json(
                response('Imam deleted successfully', true, 200, 1, null)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Update imam status
    async updateStatus(req: Request, res: Response) {
        try {
            const { imamId, isActive } = req.body;
            const imam = await imamService.updateStatus(imamId, isActive);
            if (!imam) {
                return res.status(404).json(
                    response('Imam not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Status updated successfully', true, 200, 1, imam)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Search imams
    async searchImams(req: Request, res: Response) {
        try {
            const searchTerm = req.query.q as string;
            if (!searchTerm) {
                return res.status(400).json(
                    response('Search term is required', false, 400, 0, null)
                );
            }
            const imams = await imamService.searchImams(searchTerm);
            return res.status(200).json(
                response('Search results fetched successfully', true, 200, 1, imams)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Login imam
    async loginImam(req: Request, res: Response) {
        try {
            const { imamId, password } = req.body;

            // console.log(imamId, password);

            if (!imamId || !password) {
                return res.status(400).json(
                    response('ImamId and password are required', false, 400, 0, null)
                );
            }

            const result = await imamService.loginImam(imamId, password);
            return res.status(200).json(
                response('Login successful', true, 200, 1, result)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Compare password (alternative login method)
    async comparePassword(req: Request, res: Response) {
        try {
            const { imamId, password } = req.body;

            if (!imamId || !password) {
                return res.status(400).json(
                    response('ImamId and password are required', false, 400, 0, null)
                );
            }

            const imam = await imamService.comparePassword(imamId, password);
            return res.status(200).json(
                response('Authentication successful', true, 200, 1, imam)
            );
        } catch (error: any) {
            throw error;
        }
    }

    async sendNotification(req: Request, res: Response) {
        try {
            const { fcmToken, salahId } = req.body;

            if (!fcmToken) {
                return res.status(400).json(
                    response('FCM token is required', false, 400, 0, null)
                );
            }

            const { accessToken } = await security.generateTokens({ masjidId: "9763034422", userType: "MASJID" });
            const salah = await SalahHistoryService.getSalahHistoryById(salahId);

            sendPushyNotification(fcmToken, "Audio Processed",
                "Audio has been processed successfully",
                {
                    masjidId: "9763034422",
                    token: accessToken,
                    salahId: salahId || "684aa25e6cc300866d3efe57",
                    prayerType: salah?.prayerType
                }
            );

            return res.status(200).json(
                response('Notification sent successfully', true, 200, 1, null)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Change password
    async changePassword(req: Request, res: Response) {
        try {
            const { imamId, currentPassword, newPassword } = req.body;

            if (!imamId || !currentPassword || !newPassword) {
                return res.status(400).json(
                    response('ImamId, current password, and new password are required', false, 400, 0, null)
                );
            }

            const imam = await imamService.changePassword(imamId, newPassword);
            if (!imam) {
                return res.status(404).json(
                    response('Imam not found', false, 404, 1, null)
                );
            }

            return res.status(200).json(
                response('Password changed successfully', true, 200, 1, imam)
            );
        } catch (error: any) {
            throw error;
        }
    }
    async processAudio(req: Request, res: Response) {
        try {
            const { id, uploadedFiles, prayerType, masjidId } = req.body;


            let filePath = uploadedFiles.audio;
            console.log("file Path  ;", filePath)

            const duration = await AudioService.getDuration(uploadedFiles.audio)

            if (duration > 660) {
                const { outputPath } = await AudioService.trimToFifteenMinutes(uploadedFiles.audio)
                filePath = outputPath;
            }



            const transcription = await openaiService.transcribeAudio(filePath);
            let { rakats, usage } = await openaiService.analyzeTranscription(transcription);

            const result = await QuranVerseService.getMultipleSurahs(rakats, 'en');
            const history = await SalahHistoryService.createSalahHistory(
                {
                    masjidId: masjidId,
                    audioPath: uploadedFiles.audio,
                    transcript: transcription || "error",
                    salahMeaning: result,
                    rakat: rakats,
                    prayerType,
                }
            );
            const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });
            const masjid = await masjidService.getMasjidByMasjidId(masjidId);
            const transaction = await salahTransactionService.createSalahTransaction({
                masjidId: masjidId,
                historyId: JSON.stringify(history._id),
                audioDuration: duration,
                inputTokens: usage?.input_tokens || 0,
                outputTokens: usage?.output_tokens || 0,
                processedAudioDuration: duration,
                prayerType: prayerType,
                rakat: rakats,
                transcript: transcription || "error",
                salahMeaning: result,
                audioPath: uploadedFiles.audio,
            });

            // if (masjid?.tokens) {
            //     for (const token of masjid.tokens) {
            //         sendPushyNotification(token, "Audio Processed",
            //             "Audio has been processed successfully",
            //             {
            //                 masjidId: masjidId,
            //                 token: accessToken,
            //                 salahId: history._id,

            //             }
            //         );
            //     }
            // }

            // try {
            //     await NotificationApi.post('/salah-translation', {
            //         masjidId,
            //         prayerType,
            //         masjidName: masjid?.masjidName,
            //         salahId: history._id,
            //     });
            // } catch (notificationError) {
            //     // console.log(notificationError);
            // }

            res.status(200).json(
                response('Audio processed successfully', true, 200, 1, history)
            );

        } catch (error: any) {
            console.log(error);

            throw error;
        }
    }

    async processAudio2(req: any, res: Response) {
        try {
            const { id, prayerType } = req.body;
            const { masjidId } = req?.user

            console.log(req.body);

            // console.log()
            let filePath = req?.file?.path.match(/uploads\/.*$/)?.[0] || '';
            console.log("file Path  ;", filePath)

            const count = await salahTransactionService.getTodaysTransactionCount();

            // if (count > 5) {
            //     return res.status(400).json(
            //         response('You have reached the limit of 5 transactions per day', false, 400, 0, null)
            //     );
            // }

            const duration = await AudioService.getDuration(filePath)

            if (duration > 660) {
                const { outputPath } = await AudioService.trimToFifteenMinutes(filePath)
                filePath = outputPath;
            }
            const masjid = await masjidService.getMasjidByMasjidId(masjidId);



            const transcription = await openaiService.transcribeAudio(filePath);
            let { rakats, usage } = await openaiService.analyzeTranscription(transcription);


            const localLanguage = masjid?.localLanguage == 'ur' ? masjid?.localLanguage : 'en';

            const result = await QuranVerseService.getMultipleSurahs(rakats, localLanguage);
            const history = await SalahHistoryService.createSalahHistory(
                {
                    masjidId: masjidId,
                    audioPath: filePath,
                    transcript: transcription || "error",
                    salahMeaning: result,
                    rakat: rakats,
                    prayerType,
                }
            );
            const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });

            const transaction = await salahTransactionService.createSalahTransaction({
                masjidId: masjidId,
                historyId: JSON.stringify(history._id),
                audioDuration: duration,
                inputTokens: usage?.input_tokens || 0,
                outputTokens: usage?.output_tokens || 0,
                processedAudioDuration: duration,
                prayerType: prayerType,
                rakat: rakats,
                transcript: transcription || "error",
                salahMeaning: result,
                audioPath: filePath,
            });
            await masjidService.updateCreditsAfterUsage(masjidId, 1);

            if (masjid?.tokens) {
                for (const token of masjid.tokens) {
                    sendPushyNotification(token, "Audio Processed",
                        "Audio has been processed successfully",
                        {
                            masjidId: masjidId,
                            token: accessToken,
                            salahId: history._id,
                            prayerType
                        }
                    );
                }
            }

            try {
                await NotificationApi.post('/salah-translation', {
                    masjidId,
                    prayerType,
                    masjidName: masjid?.masjidName,
                    salahId: history._id,
                });
            } catch (notificationError) {
                // console.log(notificationError);
            }

            res.status(200).json(
                response('Audio processed successfully', true, 200, 1, history)
            );

        } catch (error: any) {
            console.log(error);

            throw error;
        }
    }

    async processAudio4(req: any, res: Response) {
        const { id, prayerType } = req.body;
        const { masjidId } = req?.user;
        let filePath = req?.file?.path.match(/uploads\/.*$/)?.[0] ? req?.file?.path.match(/uploads\/.*$/)?.[0] : req?.file?.path.match(/uploads\\.*$/)?.[0] || ''; //windows

        // --- Logger Setup ---
        const logData: any = {
            masjidId,
            prayerType,
            audioPath: filePath,
            startTime: new Date(),
            status: 'PENDING',
            stages: [],
        };

        const measureStage = async (name: string, fn: () => Promise<any>) => {
            const stage: ILogStage = { name, status: 'PENDING' };
            logData.stages.push(stage);
            const startTime = Date.now();
            try {
                const result = await fn();
                stage.status = 'COMPLETED';
                stage.duration = Date.now() - startTime;
                return result;
            } catch (error) {
                stage.status = 'FAILED';
                stage.duration = Date.now() - startTime;
                throw error; // Re-throw to be caught by the main catch block
            }
        };
        // --- End Logger Setup ---

        try {
            await measureStage('1. Validation', async () => {
                const allowedPrayerTypes = ['FAJR', 'MAGHRIB', 'ISHA', 'JUMA', 'TEST'];
                if (!prayerType || !allowedPrayerTypes.includes(prayerType)) {
                    logData.status = 'ERROR_VALIDATION';
                    throw new Error('Invalid prayer type');
                }
                if (!filePath) {
                    logData.status = 'ERROR_VALIDATION';
                    throw new Error('File path is missing');
                }
            });

            const masjid = await measureStage('2. Fetch Masjid', () => masjidService.getMasjidByMasjidId(masjidId));

            const existingHistory = await measureStage('3. Cache Check', () => SalahHistoryService.findByPrayerTypeAndAudioPath(prayerType, filePath));

            if (existingHistory) {
                logData.status = 'SUCCESS_CACHED';
                logData.salahHistoryId = existingHistory._id;

                await measureStage('4. Notifications (Cached)', async () => {
                    const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });
                    if (masjid?.tokens) {
                        for (const token of masjid.tokens) {
                            sendPushyNotification(token, "Audio Processed", "Audio has been processed successfully", {
                                masjidId: masjidId,
                                token: accessToken,
                                salahId: existingHistory._id,
                                prayerType
                            });
                        }
                    }
                    try {
                        await NotificationApi.post('/salah-translation', {
                            masjidId,
                            prayerType,
                            masjidName: masjid?.masjidName,
                            salahId: existingHistory._id,
                        });
                    } catch (notificationError) {
                        console.log("Notification error (cached flow):", notificationError);
                    }
                });

                existingHistory.salahMeaning = masjid?.localLanguage == 'ur' ? existingHistory.localizations?.find((loc: any) => loc.languageCode === 'ur')?.salahMeaning || existingHistory.salahMeaning : existingHistory.salahMeaning;
                delete existingHistory.localizations;

                return res.status(200).json(
                    response('Audio processed successfully (from cache)', true, 200, 1, existingHistory)
                );
            }

            // await measureStage('4. Transaction Limit Check', async () => {
            //     const count = await salahTransactionService.getTodaysTransactionCount();
            //     if (count > 5) {
            //         logData.status = 'ERROR_LIMIT_REACHED';
            //         throw new Error('You have reached the limit of 5 transactions per day');
            //     }
            // });

            const duration = await measureStage('5. Get Audio Duration', () => AudioService.getDuration(filePath));

            if (duration > 660) {
                const trimResult = await measureStage('6. Trim Audio', () => AudioService.trimToFifteenMinutes(filePath));
                filePath = trimResult.outputPath;
                logData.audioPath = filePath; // Update log with new path
            } else {
                logData.stages.push({ name: '6. Trim Audio', status: 'SKIPPED', duration: 0, details: 'Duration within limit' });
            }

            const transcription = await measureStage('7. AI Transcription', () => openaiService.transcribeAudio(filePath));

            const { rakats, usage } = await measureStage('8. AI Analysis', () => openaiService.analyzeTranscription(transcription));

            const result: any = await measureStage('9. Fetch Verses', () => QuranVerseService.getMultipleSurahs(rakats, ['en', 'ur']));

            const history = await measureStage('10. Create Salah History', () =>
                SalahHistoryService.createSalahHistory({
                    masjidId: masjidId,
                    audioPath: filePath,
                    transcript: transcription || "error",
                    salahMeaning: result['en'],
                    rakat: rakats,
                    prayerType,
                    localizations: [{ languageCode: 'ur', salahMeaning: result['ur'] }],
                })
            );

            logData.salahHistoryId = history._id;

            history.salahMeaning = masjid?.localLanguage == 'ur' ? result['ur'] : result['en'];
            delete history.localizations;

            const { accessToken } = await measureStage('11. Generate Token', () => security.generateTokens({ id, masjidId, userType: "MASJID" }));

            await measureStage('12. Create Transaction & Update Credits', async () => {
                await salahTransactionService.createSalahTransaction({
                    masjidId: masjidId,
                    historyId: JSON.stringify(history._id),
                    audioDuration: duration,
                    inputTokens: usage?.input_tokens || 0,
                    outputTokens: usage?.output_tokens || 0,
                    processedAudioDuration: duration > 660 ? 660 : duration,
                    prayerType: prayerType,
                    rakat: rakats,
                    transcript: transcription || "error",
                    salahMeaning: result,
                    audioPath: filePath,
                });
                await masjidService.updateCreditsAfterUsage(masjidId, 1);
            });

            await measureStage('13. Send Notifications', async () => {
                if (masjid?.tokens) {
                    for (const token of masjid.tokens) {
                        sendPushyNotification(token, "Audio Processed", "Audio has been processed successfully", {
                            masjidId: masjidId,
                            token: accessToken,
                            salahId: history._id,
                            prayerType
                        });
                    }
                }
                try {
                    await NotificationApi.post('/salah-translation', {
                        masjidId,
                        prayerType,
                        masjidName: masjid?.masjidName,
                        salahId: history._id,
                    });
                } catch (notificationError) {
                    console.log("Notification error (processed flow):", notificationError);
                }
            });

            logData.status = 'SUCCESS_PROCESSED';
            res.status(200).json(
                response('Audio processed successfully', true, 200, 1, history)
            );

        } catch (error: any) {
            console.log("Error in processAudio4:", error.message);
            if (logData.status === 'PENDING') {
                logData.status = 'ERROR_PROCESSING';
            }
            logData.errorMessage = error.message;
            logData.errorStack = error.stack;

            // Determine status code based on error type
            let statusCode = 500;
            if (logData.status === 'ERROR_VALIDATION' || logData.status === 'ERROR_LIMIT_REACHED') {
                statusCode = 400;
            }

            res.status(statusCode).json(
                response(error.message, false, statusCode, 0, null)
            );
        } finally {
            logData.endTime = new Date();
            logData.totalDuration = logData.endTime.getTime() - logData.startTime.getTime();
            ProcessLogService.createLog(logData).catch((err: any) => {
                console.error("Failed to save process log:", err);
            });
        }
    }


    async testSalahNotification(req: any, res: Response) {
        try {
            const prayerType = req.body.prayerType || 'TEST'
            const masjidId = req.body.masjidId || '9014744'
            const masjid = await masjidService.getMasjidByMasjidId(masjidId);
            // console.log(masjid);
            await NotificationApi.post('/salah-translation', {
                masjidId,
                prayerType,
                masjidName: masjid?.masjidName || "Masjid e Falah",
                salahId: req.body.salahId || "6903118fc615447ec629419a",
            });

            res.status(200).json(
                response('Notification sent successfully', true, 200, 1, null)
            );

        } catch (notificationError) {
            console.log("Notification error:", notificationError);
            res.status(500).json(
                response('Failed to send test notification', false, 500, 0, null)
            );
            return;
        }

    }
    async processAudio3(req: any, res: Response) {
        try {
            const { id, prayerType } = req.body;
            const { masjidId } = req?.user

            console.log(req.body);

            // console.log()
            let filePath = req?.file?.path.match(/uploads\/.*$/)?.[0] || '';
            console.log("file Path  ;", filePath)

            // const count = await salahTransactionService.getTodaysTransactionCount();

            // //


            const duration = await AudioService.getDuration(filePath)

            if (duration > 660) {
                const { outputPath } = await AudioService.trimToFifteenMinutes(filePath)
                filePath = outputPath;
            }

            const transcription = await openaiService2.transcribeAudio(filePath);
            let { rakats } = await openaiService2.analyzeTranscription(transcription);
            const usage = {
                input_tokens: 0,
                output_tokens: 0 // Fixed variable name
            }


            const masjid = await masjidService.getMasjidByMasjidId(masjidId);

            const localLanguage = masjid?.localLanguage == 'ur' ? masjid?.localLanguage : 'en';

            const result = await QuranVerseService.getMultipleSurahs(rakats, localLanguage);
            const history = await SalahHistoryService.createSalahHistory(
                {
                    masjidId: masjidId,
                    audioPath: filePath,
                    transcript: transcription || "error",
                    salahMeaning: result,
                    rakat: rakats,
                    prayerType,
                }
            );
            const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });

            const transaction = await salahTransactionService.createSalahTransaction({
                masjidId: masjidId,
                historyId: JSON.stringify(history._id),
                audioDuration: duration,
                inputTokens: usage?.input_tokens || 0,
                outputTokens: usage?.output_tokens || 0,
                processedAudioDuration: duration,
                prayerType: prayerType,
                rakat: rakats,
                transcript: transcription || "error",
                salahMeaning: result,
                audioPath: filePath,
            });

            // if (masjid?.tokens) {
            //     for (const token of masjid.tokens) {
            //         sendPushyNotification(token, "Audio Processed",
            //             "Audio has been processed successfully",
            //             {
            //                 masjidId: masjidId,
            //                 token: accessToken,
            //                 salahId: history._id,
            //             }
            //         );
            //     }
            // }

            // try {
            //     await NotificationApi.post('/salah-translation', {
            //         masjidId,
            //         prayerType,
            //         masjidName: masjid?.masjidName,
            //         salahId: history._id,
            //     });
            // } catch (notificationError) {
            //     // console.log(notificationError);
            // }

            res.status(200).json(
                response('Audio processed successfully', true, 200, 1, history)
            );

        } catch (error: any) {
            console.log(error);

            throw error;
        }
    }

    async processAudio5(req: any, res: Response) {
        try {
            const { id, prayerType } = req.body;
            const { masjidId } = req?.user

            console.log(req.body);

            let filePath = req?.file?.path.match(/uploads\/.*$/)?.[0] || '';
            console.log("file Path  ;", filePath)


            // Check if this prayerType and audio URL combination already exists
            const existingHistory = await SalahHistoryService.findByPrayerTypeAndAudioPath(prayerType, filePath);

            if (existingHistory) {
                console.log("Found existing history record, returning cached result");

                // Generate new access token
                const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });

                const masjid = await masjidService.getMasjidByMasjidId(masjidId);

                // Send notifications for existing record
                if (masjid?.tokens) {
                    for (const token of masjid.tokens) {
                        sendPushyNotification(token, "Audio Processed",
                            "Audio has been processed successfully",
                            {
                                masjidId: masjidId,
                                token: accessToken,
                                salahId: existingHistory._id,
                                prayerType
                            }
                        );
                    }
                }

                try {
                    await NotificationApi.post('/salah-translation', {
                        masjidId,
                        prayerType,
                        masjidName: masjid?.masjidName,
                        salahId: existingHistory._id,
                    });
                } catch (notificationError) {
                    console.log("Notification error:", notificationError);
                }

                return res.status(200).json(
                    response('Audio processed successfully (from cache)', true, 200, 1, existingHistory)
                );
            }

            const count = await salahTransactionService.getTodaysTransactionCount();

            if (count > 5) {
                return res.status(400).json(
                    response('You have reached the limit of 5 transactions per day', false, 400, 0, null)
                );
            }
            const duration = await AudioService.getDuration(filePath)

            if (duration > 660) {
                const { outputPath } = await AudioService.trimToFifteenMinutes(filePath)
                filePath = outputPath;
            }

            const masjid = await masjidService.getMasjidByMasjidId(masjidId);

            const transcription = await openaiService.transcribeAudio(filePath);
            let { rakats, usage } = await openaiService.analyzeTranscription(transcription);

            const localLanguage = masjid?.localLanguage == 'ur' ? masjid?.localLanguage : 'en';

            const result = await QuranVerseService.getMultipleSurahs(rakats, localLanguage);
            const history = await SalahHistoryService.createSalahHistory(
                {
                    masjidId: masjidId,
                    audioPath: filePath,
                    transcript: transcription || "error",
                    salahMeaning: result,
                    rakat: rakats,
                    prayerType,
                }
            );
            const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });

            const transaction = await salahTransactionService.createSalahTransaction({
                masjidId: masjidId,
                historyId: JSON.stringify(history._id),
                audioDuration: duration,
                inputTokens: usage?.input_tokens || 0,
                outputTokens: usage?.output_tokens || 0,
                processedAudioDuration: duration,
                prayerType: prayerType,
                rakat: rakats,
                transcript: transcription || "error",
                salahMeaning: result,
                audioPath: filePath,
            });
            await masjidService.updateCreditsAfterUsage(masjidId, 1);

            if (masjid?.tokens) {
                for (const token of masjid.tokens) {
                    sendPushyNotification(token, "Audio Processed",
                        "Audio has been processed successfully",
                        {
                            masjidId: masjidId,
                            token: accessToken,
                            salahId: history._id,
                            prayerType
                        }
                    );
                }
            }

            try {
                await NotificationApi.post('/salah-translation', {
                    masjidId,
                    prayerType,
                    masjidName: masjid?.masjidName,
                    salahId: history._id,
                });
            } catch (notificationError) {
                console.log("Notification error:", notificationError);
            }

            res.status(200).json(
                response('Audio processed successfully', true, 200, 1, history)
            );

        } catch (error: any) {
            console.log(error);
            throw error;
        }
    }

    async processAudio6(req: any, res: Response) {
        try {
            const { id: idFromBody = req.body?.id, prayerType } = req.body;
            const { masjidId } = req?.user;
            const id = idFromBody || masjidId;

            let filePath = req?.file?.path.match(/uploads\/.*$/)?.[0] || '';
            // let filePath = req?.file?.path.match(/uploads\\.*$/)?.[0] || ''; //windows
            // console.log("file Path  ;", filePath)


            // Check if this prayerType and audio URL combination already exists
            //const existingHistory = await SalahHistoryService.findByPrayerTypeAndAudioPath(prayerType, filePath);

            //if (existingHistory) {
            //  console.log("Found existing history record, returning cached result");

            // Generate new access token
            //const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });

            //const masjid = await masjidService.getMasjidByMasjidId(masjidId);

            // Send notifications for existing record
            // if (masjid?.tokens) {
            //   for (const token of masjid.tokens) {
            //     sendPushyNotification(token, "Audio Processed",
            //      "Audio has been processed successfully",
            //    {
            //      masjidId: masjidId,
            //    token: accessToken,
            //  salahId: existingHistory._id,
            //prayerType
            // }
            //            );
            //      }
            // }

            // try {
            //   await NotificationApi.post('/salah-translation', {
            //     masjidId,
            //   prayerType,
            // masjidName: masjid?.masjidName,
            // salahId: existingHistory._id,
            //});
            //     } catch (notificationError) {
            //       console.log("Notification error:", notificationError);
            // }
            //
            //              return res.status(200).json(
            //                response('Audio processed successfully (from cache)', true, 200, 1, existingHistory)
            //          );
            //    }

            const count = await salahTransactionService.getTodaysTransactionCount();

            // if (count > 5) {
            //     return res.status(400).json(
            //         response('You have reached the limit of 5 transactions per day', false, 400, 0, null)
            //     );
            // }

            const duration = await AudioService.getDuration(filePath)

            if (duration > 660) {
                const { outputPath } = await AudioService.trimToFifteenMinutes(filePath)
                filePath = outputPath;
            }

            const masjid = await masjidService.getMasjidByMasjidId(masjidId);

            const transcription = await openaiService.transcribeAudio(filePath);
            let { rakats, usage } = await openaiService.analyzeTranscription(transcription);

            // const localLanguage = masjid?.localLanguage == 'ur' ? masjid?.localLanguage : 'en';

            const result: any = await QuranVerseService.getMultipleSurahs(rakats, ['en', 'ur']);
            const history = await SalahHistoryService.createSalahHistory(
                {
                    masjidId: masjidId,
                    audioPath: filePath,
                    transcript: transcription || "error",
                    salahMeaning: result['en'],
                    rakat: rakats,
                    prayerType,
                    localizations: [
                        { languageCode: 'ur', salahMeaning: result['ur'] },
                    ]
                }
            );
            const { accessToken } = await security.generateTokens({ id, masjidId, userType: "MASJID" });

            const transaction = await salahTransactionService.createSalahTransaction({
                masjidId: masjidId,
                historyId: JSON.stringify(history._id),
                audioDuration: duration,
                inputTokens: usage?.input_tokens || 0,
                outputTokens: usage?.output_tokens || 0,
                processedAudioDuration: duration > 660 ? 660 : duration,
                prayerType: prayerType,
                rakat: rakats,
                transcript: transcription || "error",
                salahMeaning: result,
                audioPath: filePath,
            });
            await masjidService.updateCreditsAfterUsage(masjidId, 1);

            if (masjid?.tokens) {
                for (const token of masjid.tokens) {
                    sendPushyNotification(token, "Audio Processed",
                        "Audio has been processed successfully",
                        {
                            masjidId: masjidId,
                            token: accessToken,
                            salahId: history._id,
                            prayerType
                        }
                    );
                }
            }

            try {
                await NotificationApi.post('/salah-translation', {
                    masjidId,
                    prayerType,
                    masjidName: masjid?.masjidName,
                    salahId: history._id,
                });
            } catch (notificationError) {
                console.log("Notification error:", notificationError);
            }

            res.status(200).json(
                response('Audio processed successfully', true, 200, 1, history)
            );

        } catch (error: any) {
            console.log(error);
            throw error;
        }
    }

    async isTokenValid(req: Request, res: Response) {
        try {
            return res.status(200).json(
                response('Token is valid', true, 200, 1, null)
            );
        } catch (error: any) {
            throw error;
        }
    }

    async analyzeTranscription(req: Request, res: Response) {
        try {
            const { transcription, llm } = req.body;

            if (!transcription) {
                return res.status(400).json(
                    response('Transcription is required', false, 400, 0, null)
                );
            }
            if (llm == 'google') {
                const analysis = await googleAIService.analyzeTranscription(transcription);

                const result = await QuranVerseService.getMultipleSurahs(analysis.rakats, 'en');
                return res.status(200).json(
                    response('Transcription analyzed successfully', true, 200, 1, { analysis, result })
                );
            } else if (llm == 'claude') {
                const analysis = await claudeService.analyzeTranscription(transcription);
                const result = await QuranVerseService.getMultipleSurahs(analysis.rakats, 'en');
                return res.status(200).json(
                    response('Transcription analyzed successfully', true, 200, 1, { analysis, result })
                );
            } else {
                const analysis = await openaiService.analyzeTranscription(transcription);
                const result = await QuranVerseService.getMultipleSurahs(analysis.rakats, 'en');
                return res.status(200).json(
                    response('Transcription analyzed successfully', true, 200, 1, { analysis, result })
                );
            }
        } catch (error: any) {
            throw error;
        }
    }

    // ==================== CHUNKED UPLOAD METHODS ====================

    // Initialize chunked upload
    async initChunkedUpload(req: any, res: Response) {
        try {
            const { fileName, fileSize, totalChunks, mimeType, prayerType } = req.body;
            const { masjidId } = req?.user;

            // Validation
            if (!fileName || !fileSize || !totalChunks || !mimeType) {
                return res.status(400).json(
                    response('Missing required fields: fileName, fileSize, totalChunks, mimeType', false, 400, 0, null)
                );
            }

            if (totalChunks < 1 || totalChunks > 1000) {
                return res.status(400).json(
                    response('Invalid totalChunks value (must be between 1 and 1000)', false, 400, 0, null)
                );
            }

            if (fileSize > 100 * 1024 * 1024) {
                return res.status(400).json(
                    response('File size exceeds maximum limit of 100MB', false, 400, 0, null)
                );
            }

            // Check if masjid exists and has credits
            const masjid = await masjidService.getMasjidByMasjidId(masjidId);
            if (!masjid) {
                return res.status(404).json(
                    response('Masjid not found', false, 404, 0, null)
                );
            }

            if ((masjid.credits?.available || 0) < 1) {
                return res.status(400).json(
                    response('Insufficient credits to upload audio', false, 400, 0, null)
                );
            }

            // Initialize upload session
            const uploadSession = await chunkUploadService.initializeUpload(
                masjidId,
                fileName,
                fileSize,
                totalChunks,
                mimeType,
                prayerType
            );

            return res.status(200).json(
                response('Upload session initialized successfully', true, 200, 1, {
                    uploadSessionId: uploadSession.uploadSessionId,
                    expiresAt: uploadSession.expiresAt
                })
            );
        } catch (error: any) {
            console.error('Error initializing chunked upload:', error);
            throw error;
        }
    }

    // Upload a single chunk
    async uploadChunk(req: any, res: Response) {
        try {
            const { uploadSessionId, chunkIndex } = req.body;
            const chunkData = req.file?.buffer;

            // Validation
            if (!uploadSessionId || chunkIndex === undefined || !chunkData) {
                return res.status(400).json(
                    response('Missing required fields: uploadSessionId, chunkIndex, chunk file', false, 400, 0, null)
                );
            }

            // Upload chunk
            const result = await chunkUploadService.uploadChunk(
                uploadSessionId,
                parseInt(chunkIndex),
                chunkData
            );

            return res.status(200).json(
                response('Chunk uploaded successfully', true, 200, 1, result)
            );
        } catch (error: any) {
            console.error('Error uploading chunk:', error);

            if (error.message.includes('not found') || error.message.includes('expired')) {
                return res.status(404).json(
                    response(error.message, false, 404, 0, null)
                );
            }

            throw error;
        }
    }

    // Finalize upload and process audio (combines chunks + runs processAudio4 logic)
    async finalizeChunkedUpload(req: any, res: Response) {
        try {
            const { uploadSessionId, prayerType, forceFinalize } = req.body;
            const { masjidId, id } = req?.user;

            // Validation
            if (!uploadSessionId) {
                return res.status(400).json(
                    response('uploadSessionId is required', false, 400, 0, null)
                );
            }

            const allowedPrayerTypes = ['FAJR', 'MAGHRIB', 'ISHA', 'JUMA', 'TEST'];
            if (!prayerType || !allowedPrayerTypes.includes(prayerType)) {
                return res.status(400).json(
                    response('Invalid prayer type', false, 400, 0, null)
                );
            }

            // Get upload session
            const session = await chunkUploadService.getUploadStatus(uploadSessionId);
            if (!session) {
                return res.status(404).json(
                    response('Upload session not found', false, 404, 0, null)
                );
            }

            // Verify session belongs to this masjid
            if (session.masjidId !== masjidId) {
                return res.status(403).json(
                    response('Unauthorized access to upload session', false, 403, 0, null)
                );
            }

            // Check if any chunks were uploaded
            if (session.receivedChunks.length === 0) {
                return res.status(400).json(
                    response('No chunks uploaded yet', false, 400, 0, null)
                );
            }

            // For streaming mode: Check if chunks are consecutive (0, 1, 2, 3... with no gaps)
            // For non-streaming: Check if all expected chunks received
            const hasGaps = await chunkUploadService.hasGapsInChunks(uploadSessionId);

            if (hasGaps && !forceFinalize) {
                const missingChunks = await chunkUploadService.getMissingChunks(uploadSessionId);
                return res.status(400).json(
                    response(
                        `Upload has missing chunks. Received: ${session.receivedChunks.length}, Missing: ${missingChunks.length}`,
                        false,
                        400,
                        0,
                        {
                            received: session.receivedChunks.length,
                            total: session.totalChunks,
                            missingChunks: missingChunks.slice(0, 10), // Show first 10 missing
                            hint: 'Set forceFinalize:true to process only received chunks'
                        }
                    )
                );
            }

            // Combine chunks
            const filePath = await chunkUploadService.combineChunks(uploadSessionId);
            console.log('Combined file path:', filePath);

            // Check if this prayerType and audio URL combination already exists
            const existingHistory = await SalahHistoryService.findByPrayerTypeAndAudioPath(prayerType, filePath);

            if (existingHistory) {
                console.log('Found existing history record, returning cached result');

                const { accessToken } = await security.generateTokens({ id, masjidId, userType: 'MASJID' });
                const masjid = await masjidService.getMasjidByMasjidId(masjidId);

                if (masjid?.tokens) {
                    for (const token of masjid.tokens) {
                        sendPushyNotification(token, 'Audio Processed',
                            'Audio has been processed successfully',
                            {
                                masjidId: masjidId,
                                token: accessToken,
                                salahId: existingHistory._id,
                                prayerType
                            }
                        );
                    }
                }

                try {
                    await NotificationApi.post('/salah-translation', {
                        masjidId,
                        prayerType,
                        masjidName: masjid?.masjidName,
                        salahId: existingHistory._id,
                    });
                } catch (notificationError) {
                    console.log('Notification error:', notificationError);
                }

                existingHistory.salahMeaning = masjid?.localLanguage == 'ur'
                    ? existingHistory.localizations?.find(loc => loc.languageCode === 'ur')?.salahMeaning || existingHistory.salahMeaning
                    : existingHistory.salahMeaning;
                delete existingHistory.localizations;

                return res.status(200).json(
                    response('Audio processed successfully (from cache)', true, 200, 1, existingHistory)
                );
            }

            // Check daily transaction limit
            const count = await salahTransactionService.getTodaysTransactionCount();
            if (count > 5) {
                return res.status(400).json(
                    response('You have reached the limit of 5 transactions per day', false, 400, 0, null)
                );
            }

            // Get audio duration
            const duration = await AudioService.getDuration(filePath);
            let processedFilePath = filePath;

            // Trim if too long
            if (duration > 660) {
                const { outputPath } = await AudioService.trimToFifteenMinutes(filePath);
                processedFilePath = outputPath;
            }

            // Get masjid details
            const masjid = await masjidService.getMasjidByMasjidId(masjidId);

            // Transcribe and analyze
            const transcription = await openaiService.transcribeAudio(processedFilePath);
            let { rakats, usage } = await openaiService.analyzeTranscription(transcription);

            // Get Quran verses in both languages
            const result: any = await QuranVerseService.getMultipleSurahs(rakats, ['en', 'ur']);

            // Create salah history
            const history = await SalahHistoryService.createSalahHistory({
                masjidId: masjidId,
                audioPath: processedFilePath,
                transcript: transcription || 'error',
                salahMeaning: result['en'],
                rakat: rakats,
                prayerType,
                localizations: [
                    { languageCode: 'ur', salahMeaning: result['ur'] },
                ]
            });

            // Generate access token
            const { accessToken } = await security.generateTokens({ id, masjidId, userType: 'MASJID' });

            // Create transaction record
            await salahTransactionService.createSalahTransaction({
                masjidId: masjidId,
                historyId: JSON.stringify(history._id),
                audioDuration: duration,
                inputTokens: usage?.input_tokens || 0,
                outputTokens: usage?.output_tokens || 0,
                processedAudioDuration: duration > 660 ? 660 : duration,
                prayerType: prayerType,
                rakat: rakats,
                transcript: transcription || 'error',
                salahMeaning: result,
                audioPath: processedFilePath,
            });

            // Update credits
            await masjidService.updateCreditsAfterUsage(masjidId, 1);

            // Send push notifications
            if (masjid?.tokens) {
                for (const token of masjid.tokens) {
                    sendPushyNotification(token, 'Audio Processed',
                        'Audio has been processed successfully',
                        {
                            masjidId: masjidId,
                            token: accessToken,
                            salahId: history._id,
                            prayerType
                        }
                    );
                }
            }

            // Send notification to external API
            try {
                await NotificationApi.post('/salah-translation', {
                    masjidId,
                    prayerType,
                    masjidName: masjid?.masjidName,
                    salahId: history._id,
                });
            } catch (notificationError) {
                console.log('Notification error:', notificationError);
            }

            // Adjust response based on user's language preference
            history.salahMeaning = masjid?.localLanguage == 'ur' ? result['ur'] : result['en'];
            delete history.localizations;

            return res.status(200).json(
                response('Audio processed successfully', true, 200, 1, history)
            );

        } catch (error: any) {
            console.error('Error finalizing chunked upload:', error);
            throw error;
        }
    }

    // Get upload status (for resume capability)
    async getChunkedUploadStatus(req: any, res: Response) {
        try {
            const { uploadSessionId } = req.params;
            const { masjidId } = req?.user;
            console.log(masjidId);


            if (!uploadSessionId) {
                return res.status(400).json(
                    response('uploadSessionId is required', false, 400, 0, null)
                );
            }

            const session = await chunkUploadService.getUploadStatus(uploadSessionId);

            if (!session) {
                return res.status(404).json(
                    response('Upload session not found', false, 404, 0, null)
                );
            }

            // Verify session belongs to this masjid
            if (session.masjidId !== masjidId) {
                return res.status(403).json(
                    response('Unauthorized access to upload session', false, 403, 0, null)
                );
            }

            // Get missing chunks
            const missingChunks = await chunkUploadService.getMissingChunks(uploadSessionId);

            return res.status(200).json(
                response('Upload status retrieved successfully', true, 200, 1, {
                    status: session.status,
                    receivedChunks: session.receivedChunks.length,
                    totalChunks: session.totalChunks,
                    missingChunks,
                    isComplete: session.receivedChunks.length === session.totalChunks,
                    expiresAt: session.expiresAt
                })
            );
        } catch (error: any) {
            console.log(error);

            console.error('Error getting upload status:', error);
            throw error;
        }
    }

    // Cancel upload
    async cancelChunkedUpload(req: any, res: Response) {
        try {
            const { uploadSessionId } = req.body;
            const { masjidId } = req?.user;

            if (!uploadSessionId) {
                return res.status(400).json(
                    response('uploadSessionId is required', false, 400, 0, null)
                );
            }

            const session = await chunkUploadService.getUploadStatus(uploadSessionId);

            if (!session) {
                return res.status(404).json(
                    response('Upload session not found', false, 404, 0, null)
                );
            }

            // Verify session belongs to this masjid
            if (session.masjidId !== masjidId) {
                return res.status(403).json(
                    response('Unauthorized access to upload session', false, 403, 0, null)
                );
            }

            await chunkUploadService.cancelUpload(uploadSessionId);

            return res.status(200).json(
                response('Upload cancelled successfully', true, 200, 1, null)
            );
        } catch (error: any) {
            console.error('Error cancelling upload:', error);
            throw error;
        }
    }
}

export default new ImamController();
