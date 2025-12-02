import serverlessHttp from 'serverless-http';
import app from './app';

export const handler = serverlessHttp(app, {
    request(request: any, event: any) {
        const contentType = (event.headers?.['Content-Type'] || event.headers?.['content-type'] || '').toLowerCase();

        // Parse body only if Content-Type is JSON
        if (event.body && typeof event.body === 'string' && contentType.includes('application/json')) {
            try {
                request.body = JSON.parse(event.body);
            } catch (err) {
                console.error('Failed to parse JSON body:', err);
                throw new Error('Invalid JSON format');
            }
        }

        // Leave body unprocessed for multipart/form-data or other content types
    },
    response(response: any, event: any, context: any) {
        const binaryTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];

        // Check if headers exist and include 'content-type'
        const contentType = response?.headers?.['content-type'];

        // Handle binary responses only for specific content types
        if (contentType && binaryTypes.includes(contentType)) {
            response.isBase64Encoded = true;
        }

        return response;
    },
});
