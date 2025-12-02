import { Request, Response } from 'express';
import UserMasjidService from './user-masjid.service';

import response from '../../common/utils/response';
export class UserMasjidController {

    async addMasjidIdToUserId(req: Request, res: Response) {
        try {
            const userId = req.body.userId;
            const masjidID = req.body.masjidID;
            // console.log(masjidID);

            console.log("first userMasjid in controller", masjidID);
            const userMasjid = await UserMasjidService.addMasjidIdToUserId(userId, masjidID);
            
            if (!userMasjid) {
                return res.status(404).json(
                    response('Something went wrong', true, 404, 1, null)
                );
            }

            return res.status(201).json(
                response('Masjid subscribed successfully', true, 200, 1, userMasjid)
            );
        } catch (error) {
            throw error;
        }
    }

    async getMasjidIdsByUserId(req: Request, res: Response) {
        try {
            const userId = req.params.userId;
            const masjidIds = await UserMasjidService.getMasjidIdsByUserId(userId);
            if (!masjidIds) {
                return res.status(404).json(
                    response('No masjid IDs found for this user', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Subscribed masjid IDs retrieved successfully', true, 200, 1, masjidIds)
            );
        } catch (error) {
            throw error;
        }
    }

    async getDetailMasjidIdsByUserId(req: Request, res: Response) {
        try {
            const userId = req.body.userId;
            const masjidIds = await UserMasjidService.getDetailMasjidIdsByUserId(userId);
            if (!masjidIds) {
                return res.status(404).json(
                    response('No masjid IDs found for this user', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Subscribed masjid IDs retrieved successfully', true, 200, 1, masjidIds)
            );
        } catch (error) {
            throw error;
        }
    }

    async updateIsFavorite(req: Request, res: Response) {
        try {
            const { userId, masjidID, isFavorite } = req.body;

            if (typeof isFavorite !== "boolean") {
                return res.status(400).json({ message: "isFavorite must be true or false" });
            }

            const updated = await UserMasjidService.updateIsFavorite(userId, masjidID, isFavorite);
            if (!updated) {
                return res.status(404).json({ message: "User or Masjid not found" });
            }

            return res.json({ message: "Favorite status updated", data: updated });
        } catch (error: any) {
            return res.status(500).json({ message: "Internal server error", error: error.message });
        }
    }
    async removeMasjidIdFromUserId(req: Request, res: Response) {
        try {
            const userId = req.body.userId;
            const masjidID = req.body.masjidID;
            const userMasjid = await UserMasjidService.removeMasjidIdFromUserId(userId, masjidID);
            if (!userMasjid) {
                return res.status(404).json(
                    response('Masjid ID not found for this user', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Masjid unsubscribed successfully', true, 200, 1, userMasjid)
            );
        } catch (error) {
            throw error;
        }
    }
}

export default new UserMasjidController();