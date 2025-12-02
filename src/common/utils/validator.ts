import { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";
import response from "./response";

export default (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res
            .status(400)
            .send(
                response("validation error : " + errors.array()[0].msg, false, 400, 0, {
                    error: errors.array(),
                })
            );
    }
    next();
};