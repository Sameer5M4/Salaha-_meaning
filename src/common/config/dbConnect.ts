import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoClientOptions } from 'mongodb';
import path from 'path';

// Load environment variables from .env file
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhodddst:27017/test';
let mongooseOptions;

if (process.env.NODE_ENV === 'test') {
  // MongoDB connection options
  mongooseOptions = {
    maxPoolSize: 10, // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    tls: true,
    tlsCertificateKeyFile: `${path.join(__dirname, process.env.DB_CERT_LOCATION || '')}`,
    authMechanism: 'MONGODB-X509',
    authSource: '$external',
  } as mongoose.ConnectOptions & MongoClientOptions;

} else if (process.env.NODE_ENV === 'development') {
  // MongoDB connection options
  mongooseOptions = {
    tls: true,
    tlsCAFile: path.resolve(process.env.DB_CA_LOCATION || ""),
    tlsCertificateKeyFile: path.resolve(process.env.DB_CERT_LOCATION || ""),
    authMechanism: "MONGODB-X509",
    authSource: "$external",
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
  } as mongoose.ConnectOptions & MongoClientOptions;
}else {
  // Production or other environments
  mongooseOptions = {
    maxPoolSize: 10, // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  } as mongoose.ConnectOptions & MongoClientOptions;
}

// Function to connect to MongoDB with retry mechanism
const dbConnect = async (retries = 5, delay = 5000): Promise<void> => {
  while (retries) {
    try {
      console.log(MONGO_URI, mongooseOptions);
      await mongoose.connect(MONGO_URI, mongooseOptions);
      console.log('MongoDB connected successfully');

      // Add connection event listeners
      mongoose.connection.on('connected', () => {
        console.log('Mongoose connected to MongoDB');
      });

      mongoose.connection.on('error', (err) => {
        console.error('Mongoose connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('Mongoose disconnected from MongoDB');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('Mongoose reconnected to MongoDB');
      });

      break; // Break the loop once connected
    } catch (error) {
      console.error(`MongoDB connection attempt failed. Retries left: ${retries - 1}`, error);
      retries -= 1;

      if (retries === 0) {
        console.error('MongoDB connection failed after maximum retries');
        process.exit(1); // Exit if connection fails after retries
      }

      // Wait for the delay before retrying
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

// Gracefully close MongoDB connection on shutdown
const gracefulShutdown = (msg: string, callback: () => void): void => {
  mongoose.connection.close()
    .then(() => {
      console.log(`Mongoose disconnected through ${msg}`);
      callback();  // Call the provided callback after closing the connection
    })
    .catch((err) => {
      console.error('Error during MongoDB disconnection:', err);
      callback();  // Ensure the callback is called even on error
    });
};


// Handle process termination (e.g., SIGINT, SIGTERM)
process.on('SIGINT', () => gracefulShutdown('app termination (SIGINT)', () => process.exit(0)));
process.on('SIGTERM', () => gracefulShutdown('Heroku app termination (SIGTERM)', () => process.exit(0)));

// Export the connection function
export default dbConnect;
