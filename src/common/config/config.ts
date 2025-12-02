// src/config/config.ts
import dotenv from "dotenv";
import path from "path";

const env = process.env.NODE_ENV || "development";

const envFile = {
  development: ".env.dev",
  production: ".env.production",
  test: ".env.test",
}[env];

dotenv.config({ path: path.resolve(__dirname, `../../../${envFile}`) });



// console.log(process.env.PORT);


const config = {
  port: process.env.PORT || 3000,
  env: env,
  languagesCode: process.env.LANGUAGES_CODE?.split(",") || ["ur"],
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/test',
  jwtSecret: process.env.JWT_SECRET || "MOMIN",
  saltRounds: parseInt(process.env.SALT_ROUNDS || "10", 10),
  tokenTime: process.env.TOKEN_TIME || "1m", // Short-lived access token
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || "Momin",
  refreshTokenTime: process.env.REFRESH_TOKEN_TIME || "7d", // Long-lived refresh token
  encryptionKey: process.env.ENCRYPTION_KEY || "Momin",
  hmacSecretKey: process.env.HMAC_SECRET_KEY || 'your-secret-key',
  apiSecreteKey: process.env.API_SECRET_KEY || 'your-api-key',
  pushyApiKey: process.env.PUSHY_API_KEY || 'your-pushy-api-key',
  email: {
    user: process.env.EMAIL_USER || "your-email-user",
    pass: process.env.EMAIL_PASS || "your-email-password",
    host: process.env.EMAIL_HOST || "your-email-host",
    port: parseInt(process.env.EMAIL_PORT || "587", 10),
  },
  aws: {
    accessKeyId: process.env.CUSTOM_AWS_ACCESS_KEY_ID || "your-access-key-id",
    secretAccessKey: process.env.CUSTOM_AWS_SECRET_ACCESS_KEY || "your-secret-access-key",
    region: process.env.CUSTOM_AWS_REGION || "your-region",
    bucketName: process.env.CUSTOM_AWS_BUCKET_NAME || "your-bucket-name",
    baseUrl: process.env.CUSTOM_AWS_BASE_URL || "your-base-url",
  },
  PNR: {
    referral: process.env.referral || 'REFERRAL',
    onboardingQuestion: process.env.oboarding_question || "ONBOARDING_QUESTION",
    POINTS_AND_REWARDS_URL: process.env.POINTS_AND_REWARDS_URL || "http://localhost:3002/v1/api/"
  },
  NOTIFICATION_URL: process.env.NOTIFICATION_URL || "http://localhost:3003/notifications-service/v1/api/notifications/salah-translation",
};


export default config;