import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import response from "../utils/response";
import SecurityService from "../utils/security";

const auth = (roles: string[] = []) => {
  return async (req: any, res: Response, next: NextFunction) => {
    try {
      const token = req.header("Authorization")?.replace("Bearer ", "");



      if (!token) {
        return res
          .status(401)
          .json(
            response("Access denied. No token provided.", false, 401, 0, {})
          );
      }

      const decoded: any = SecurityService.verifyAccessToken(token);


      // console.log("Decoded Token:", decoded);

      if (roles.length && !roles.includes(decoded.userType)) {
        return res
          .status(403)
          .json(
            response(
              "Access denied. Insufficient permissions.",
              false,
              403,
              0,
              {}
            )
          );
      }

      if (!req.body) {
        req.body = {};
      }

      // console.log(decoded);

      req.user = decoded;


      req.body.id = decoded?.id;
      req.body.userType = decoded?.userType;
      req.body.languageCode = decoded?.languageCode || 'en';
      if (decoded?.masjidId) {
        req.body.masjidId = decoded?.masjidId;
      }


      req.body.userId = decoded?.userId;
      console.log(req.body)

      next();
    } catch (err: any) {
      console.log(err);

      res.status(401).json(response("Invalid token", false, 401, 0, {}));
    }
  };
};

export default auth;
