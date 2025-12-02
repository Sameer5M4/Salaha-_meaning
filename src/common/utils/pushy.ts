import Pushy from 'pushy';
import config from '../config/config';

// Initialize Pushy instance
const pushyAPIKey: string = config.pushyApiKey;
const pushy = new Pushy(pushyAPIKey);

// Define optional data payload type
interface NotificationData {
    [key: string]: any;
}

/**
 * Send a push notification using Pushy SDK
 * @param deviceToken - Pushy device token (string)
 * @param title - Notification title
 * @param message - Notification message body
 * @param data - Optional custom data payload
 */
export async function sendPushyNotification(
    deviceToken: string,
    title: string,
    message: string,
    data: NotificationData = {}
): Promise<void> {
    const dataPayload: NotificationData = {
        title,
        message,
        ...data,
    };

    const options = {
        notification: {
            title,
            body: message,
            sound: 'default',
        },
    };

    try {
        const response = await pushy.sendPushNotification(dataPayload, deviceToken, options);
        console.log('✅ Pushy notification sent:', response);
    } catch (err) {
        console.error('❌ Pushy notification error:', err);
    }
}