import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import response from "../utils/response";
import SecurityService from "../utils/security";
import { decryptMasjidId } from "../utils/masjidDecryption";

const auth = (roles: string[] = []) => {
    return async (req: any, res: Response, next: NextFunction) => {
        try {
            const masjidId = String(decryptMasjidId(req.header("masjidId"))).trim();
            if (!masjidId || masjidId.length !== 7 || isNaN(+masjidId)) {
                return res.status(400).json(
                    response('Invalid masjidId. It must be a 7 digit numerical string.', false, 400, 0, null)
                );
            }

            if (!req.body) {
                req.body = {};
            }

            req.user = { masjidId }



            next();
        } catch (err: any) {
            res.status(401).json(response("Invalid token", false, 401, 0, {}));
        }
    };
};

export default auth;
