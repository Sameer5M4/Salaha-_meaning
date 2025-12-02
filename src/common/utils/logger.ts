// import { createLogger, transports, format } from 'winston';
// import path from 'path';
// import fs from 'fs';

// // Helper to ensure the log directory exists
// const ensureLogDirectoryExists = (dirPath: string): void => {
//   if (!fs.existsSync(dirPath)) {
//     try {
//       fs.mkdirSync(dirPath, { recursive: true });
//       console.log(`Log directory created: ${dirPath}`);
//     } catch (err) {
//       if (err instanceof Error) {
//         console.error(`Error creating log directory: ${err.message}`);
//       } else {
//         console.error('Unknown error occurred while creating log directory');
//       }
//     }
//   } else {
//     console.log(`Log directory already exists: ${dirPath}`);
//   }
// };

// // Get the log file path dynamically based on current date
// const getLogFilePath = (): string => {
//   const date = new Date();
//   const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
//   const day = String(date.getDate()).padStart(2, '0'); // DD
//   const logDir = path.join(process.cwd(), 'logs', yearMonth); // logs/YYYY-MM

//   // Ensure directory exists
//   console.log(`Checking or creating log directory at: ${logDir}`);
//   ensureLogDirectoryExists(logDir);

//   // Return the full path to the daily log file
//   const logFilePath = path.join(logDir, `${day}.log`);
//   console.log(`Log file path resolved to: ${logFilePath}`);
//   return logFilePath;
// };

// // Create the logger
// const logger = createLogger({
//   level: 'info',
//   format: format.combine(
//     format.timestamp(), // Add timestamp to the logs
//     format.json() // Log in JSON format for better structured logs
//   ),
//   transports: [
//     new transports.File({
//       filename: getLogFilePath(), // Log file path is dynamic (daily log in monthly dir)
//       level: 'error', // Only log errors to file
//     }),
//     new transports.Console({
//       level: 'info', // Log info-level messages and above to the console
//       format: format.combine(
//         format.colorize(),
//         format.simple() // Simple format for console output
//       ),
//     }),
//   ],
// });

// export default logger;
