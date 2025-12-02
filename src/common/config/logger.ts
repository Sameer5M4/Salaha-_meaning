import { createLogger, transports, format } from 'winston';
import path from 'path';
import fs from 'fs';

// Helper to ensure the log directory exists
const ensureLogDirectoryExists = (dirPath: string) => {
  if (!fs.existsSync(dirPath)) {
    try {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`Log directory created successfully: ${dirPath}`);
    } catch (error: unknown) {
      // Type narrowing: Check if error is an instance of Error
      if (error instanceof Error) {
        console.error(`Failed to create log directory: ${error.message}`);
      } else {
        console.error('Unknown error occurred while creating log directory');
      }
    }
  }
};

// Get log file path based on the current date (monthly directory, daily file)
const getLogFilePath = () => {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // e.g., 2024-09
  const day = String(date.getDate()).padStart(2, '0'); // e.g., 28
  const logDir = path.join(process.cwd(), 'logs', yearMonth); // logs/YYYY-MM

  // Ensure directory exists
  ensureLogDirectoryExists(logDir);

  // Return the full path to the daily log file
  return path.join(logDir, `${day}.log`);
};

// Create the logger
const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(), // Add timestamp to the logs
    format.json() // Log in JSON format
  ),
  transports: [
    new transports.File({
      filename: getLogFilePath(), // File path based on date
      level: 'error', // Log only errors to the file
    }),
    new transports.Console({
      level: 'info', // Log info-level messages and above to the console
      format: format.combine(
        format.colorize(),
        format.simple() // Simple format for console output
      ),
    }),
  ],
});

export default logger;
