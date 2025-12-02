import admin from 'firebase-admin';
import path from 'path';


const serviceAccount = require(path.resolve(__dirname, '../../../appligent--apps-firebase-adminsdk-r7iz7-2253e0c56f.json'));

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

// Function to verify Google ID token using Firebase Admin SDK
const verifyGoogleIdToken = async (idToken: string) => {
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        // console.log('Decoded token:', decodedToken);
        return decodedToken;
    } catch (error) {
        console.error('Error verifying Google ID token:', error);
        throw error;
    }
};

// Main function to verify social ID based on login type
const verifySocialId = async (loginType: string, idToken: string) => {
    try {
        let payload;
        switch (loginType) {
            case 'google':
                payload = await verifyGoogleIdToken(idToken);
                break;
            default:
                throw new Error('Unsupported login type');
        }
        return payload;
    } catch (error) {
        console.error(`Error verifying ${loginType} token:`, error);
        throw error;
    }
};

export { verifySocialId };

// Example usage
// const idToken = 'YOUR_ID_TOKEN_HERE';
// verifySocialId('google', idToken).then(payload => {
//   console.log('Payload:', payload);
// }).catch(error => {
//   console.error('Error:', error);
// });
