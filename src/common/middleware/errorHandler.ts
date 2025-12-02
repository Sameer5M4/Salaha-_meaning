import { Request, Response, NextFunction } from "express";
// import logger from "../utils/logger";
import response from "../utils/response";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Log detailed error with full request information
  // logger.error({
  //   message: err.message,
  //   stack: err.stack, // Include the stack trace
  //   method: req.method, // HTTP method
  //   url: req.url,       // URL that caused the error
  //   headers: req.headers, // Request headers
  //   body: req.body,     // Request body
  //   query: req.query,   // Query parameters
  // });

  // Send error response with sanitized message for production
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json(response(err.message, false, statusCode, 0, null));
}
