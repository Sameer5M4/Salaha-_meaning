import { NextFunction, Request, Response } from "express";
import response from "../utils/response";

export default (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json(response("route not found", false, 404, 0, null));
};
