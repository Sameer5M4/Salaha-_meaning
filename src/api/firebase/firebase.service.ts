import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { RecitationAnalysisResult } from '../salah-meaning/salah-meaning.interface';
interface NotificationMessage {
    notification?: {
        title: string;
        body: string;
    };
    data?: any;
    token?: string;
}

class FirebaseService {
    private initialized = false;

    constructor() {
        this.initialize();
    }

    private initialize() {
        try {
            // Check if the service account file path is defined
            const serviceAccountPath = process.env.FIREBASE_CONFIG_PATH;

            if (!serviceAccountPath) {
                console.warn('Firebase config path not defined. Firebase services will not be available.');
                return;
            }

            // Read the configuration file
            const serviceAccountContent = fs.readFileSync(path.resolve(serviceAccountPath), 'utf8');
            const serviceAccount = JSON.parse(serviceAccountContent);

            // Initialize Firebase Admin SDK
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                // The databaseURL is typically included in the JSON file, but can be overridden
                databaseURL: process.env.FIREBASE_DATABASE_URL || serviceAccount.databaseURL
            });

            this.initialized = true;
            console.log('Firebase Admin SDK initialized successfully');
        } catch (error) {
            console.error('Error initializing Firebase Admin SDK:', error);
        }
    }

    /**
     * Send analysis result to an Android device via Firebase Cloud Messaging
     * @param userId The user ID who performed the analysis
     * @param deviceToken The FCM token of the Android device
     * @param analysisResult The analysis result to send
     */
    async sendAnalysisResult(
        userId: string,
        deviceToken: string,
        analysisResult: RecitationAnalysisResult
    ): Promise<boolean> {
        if (!this.initialized) {
            console.warn('Firebase not initialized. Cannot send analysis result.');
            return false;
        }

        try {
            // Convert analysis result to JSON string



            const analysisResultJson = JSON.stringify(analysisResult.recitation);

            // Check if the resulting JSON string is too large (FCM has a 4KB limit)
            if (Buffer.byteLength(analysisResultJson, 'utf8') > 3800) { // Using 3800 to be safe
                console.log('Analysis result is too large for FCM, sending notification with ID only');

                // Send a notification with just the ID and basic info
                const notification = {
                    data: {
                        type: 'analysis_result_ready',
                        userId: String(userId),
                        timestamp: new Date().toISOString(),
                        // Only send minimal data
                        resultId: analysisResult.id ? String(analysisResult.id) : 'unknown',
                        rakatCount: analysisResult.recitation ? String(analysisResult.recitation.length) : '0',
                        message: 'Your recitation analysis is ready. Tap to view.'
                    },
                    token: deviceToken
                };

                console.log('Sending notification message to device token:', deviceToken);
                const response = await admin.messaging().send(notification);
                console.log('Successfully sent notification to device:', response);
                return true;
            }

            // If not too large, send the full result
            const message = {
                data: {
                    type: 'analysis_result',
                    userId: String(userId),
                    timestamp: new Date().toISOString(),
                    // Convert the entire analysisResult object to a JSON string
                    analysisResult: analysisResultJson
                },
                token: deviceToken
            };

            console.log('Sending full analysis to device token:', deviceToken);

            const response = await admin.messaging().send(message);
            console.log('Successfully sent analysis result to device:', response);
            return true;
        } catch (error: any) {
            console.error('Error sending analysis result to device:', error);

            // If the error is about message size, try sending just a notification
            if (error.toString && error.toString().includes('too big')) {
                try {
                    console.log('Retrying with notification-only message');
                    const notification = {
                        data: {
                            type: 'analysis_result_ready',
                            userId: String(userId),
                            timestamp: new Date().toISOString(),
                            message: 'Your recitation analysis is ready. Tap to view details.'
                        },
                        token: deviceToken
                    };

                    const response = await admin.messaging().send(notification);
                    console.log('Successfully sent notification to device:', response);
                    return true;
                } catch (retryError) {
                    console.error('Error sending notification-only message:', retryError);
                    return false;
                }
            }

            return false;
        }
    }

    /**
     * Send analysis result to a topic (multiple devices)
     * @param userId The user ID who performed the analysis
     * @param topic The FCM topic to send to
     * @param analysisResult The analysis result to send
     */
    async sendAnalysisResultToTopic(
        userId: string,
        topic: string,
        analysisResult: RecitationAnalysisResult
    ): Promise<boolean> {
        if (!this.initialized) {
            console.warn('Firebase not initialized. Cannot send analysis result to topic.');
            return false;
        }

        try {
            // Only send a notification about the result, not the full data
            // This is safer for topic messages which might go to many devices
            const message = {
                data: {
                    type: 'analysis_result_ready',
                    userId: String(userId),
                    timestamp: new Date().toISOString(),
                    // Only send minimal data
                    resultId: analysisResult.id ? String(analysisResult.id) : 'unknown',
                    message: 'Your recitation analysis is ready. Tap to view details.'
                },
                topic: topic
            };

            console.log('Sending notification to topic:', topic);

            const response = await admin.messaging().send(message);
            console.log('Successfully sent notification to topic:', response);
            return true;
        } catch (error) {
            console.error('Error sending notification to topic:', error);
            return false;
        }
    }

    /**
     * Subscribe a device token to a user-specific topic
     * @param deviceToken The FCM token of the device
     * @param userId The user ID to create a topic for
     */
    async subscribeToUserTopic(deviceToken: string, userId: string): Promise<boolean> {
        if (!this.initialized) {
            console.warn('Firebase not initialized. Cannot subscribe to user topic.');
            return false;
        }

        try {
            const topic = `user_${userId}`;
            const response = await admin.messaging().subscribeToTopic(deviceToken, topic);
            console.log('Successfully subscribed to user topic:', response);
            return true;
        } catch (error) {
            console.error('Error subscribing to user topic:', error);
            return false;
        }
    }

    /**
     * Send a custom message to a device via Firebase Cloud Messaging
     * @param deviceToken The FCM token of the device
     * @param message The message to send
     */
    async sendMessage(deviceToken: string, message: NotificationMessage): Promise<string> {
        if (!this.initialized) {
            console.warn('Firebase not initialized. Cannot send message.');
            throw new Error('Firebase not initialized');
        }

        try {
            // Ensure data values are strings (FCM requirement)
            if (message.data) {
                Object.keys(message.data).forEach(key => {
                    if (typeof message.data![key] !== 'string') {
                        message.data![key] = String(message.data![key]);
                    }
                });
            }

            console.log('Sending message to device token:', deviceToken);
            const response = await admin.messaging().send({
                ...message,
                token: deviceToken
            });
            console.log('Successfully sent message to device:', response);
            return response;
        } catch (error) {
            console.error('Error sending message to device:', error);
            throw error;
        }
    }

    /**
     * Subscribe a device to a specific imam's topic
     * @param deviceToken The FCM token of the device
     * @param imamId The imam ID to create a topic for
     */
    async subscribeToImamTopic(deviceToken: string, imamId: string): Promise<boolean> {
        if (!this.initialized) {
            console.warn('Firebase not initialized. Cannot subscribe to imam topic.');
            return false;
        }

        try {
            const topic = `imam_${imamId}`;
            const response = await admin.messaging().subscribeToTopic(deviceToken, topic);
            console.log('Successfully subscribed to imam topic:', response);
            return true;
        } catch (error) {
            console.error('Error subscribing to imam topic:', error);
            return false;
        }
    }
}

export const firebaseService = new FirebaseService();
