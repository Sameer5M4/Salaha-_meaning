import { Request, Response } from 'express';
import { masjidService } from './masjid.service';
import response from '../../common/utils/response';
import { imamService } from '../imam/imam.service';
import { IMasjid } from './masjid.interface';
import { NotificationApi } from '../../common/utils/HttpClient';
import { sendPushyNotification } from '../../common/utils/pushy';

class MasjidController {
    // Create a new masjid
    async createMasjid(req: Request, res: Response) {
        try {
            const masjid = await masjidService.createMasjid(req.body);
            return res.status(201).json(
                response('Masjid created successfully', true, 201, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    async getMasjidCredits(req: Request, res: Response) {
        try {
            const { masjidId } = req.body;
            const masjid = await masjidService.getMasjidCredits(masjidId);
            return res.status(201).json(
                response('Masjid credits fetched successfully', true, 201, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get all masjids
    async getAllMasjids(req: Request, res: Response) {
        try {
            const { userId } = req.body;
            const selectBox = req.body.selectBox
            const masjids = await masjidService.getAllMasjids(selectBox, userId);
            return res.status(200).json(
                response('Masjids fetched successfully', true, 200, 1, masjids)
            );
        } catch (error: any) {
            throw error;
        }
    }

    async getMasjidSelectBox(req: Request, res: Response) {
        try {
            const masjids = await masjidService.getMasjidSelectBox();
            return res.status(200).json(
                response('Masjids fetched successfully', true, 200, 1, masjids)
            );
        } catch (error: any) {
            throw error;
        }
    }
    // Get masjid by ID
    async getMasjidById(req: Request, res: Response) {
        try {
            const masjid = await masjidService.getMasjidById(req.params.id);
            if (!masjid) {
                return res.status(404).json(
                    response('Masjid not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Masjid fetched successfully', true, 200, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get masjid by masjidId
    async getMasjidByMasjidId(req: Request, res: Response) {
        try {


            const masjid = await masjidService.getMasjidByMasjidId(req.params.masjidId);
            if (!masjid) {
                return res.status(404).json(
                    response('Masjid not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Masjid fetched successfully', true, 200, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Update masjid
    async updateMasjid(req: Request, res: Response) {
        try {
            const masjid = await masjidService.updateMasjid(req.params.id, req.body);
            if (!masjid) {
                return res.status(404).json(
                    response('Masjid not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Masjid updated successfully', true, 200, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Delete masjid
    async deleteMasjid(req: Request, res: Response) {
        try {
            const result = await masjidService.softDeleteMasjid(req.params.id);
            return res.status(200).json(
                response('Masjid deleted successfully', true, 200, 1, null)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get masjids by city
    async getMasjidsByCity(req: Request, res: Response) {
        try {
            const masjids = await masjidService.getMasjidsByCity(req.params.city);
            return res.status(200).json(
                response('Masjids fetched successfully', true, 200, 1, masjids)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get masjids by userId
    async getMasjidsByUserId(req: Request, res: Response) {
        try {
            const masjids = await masjidService.getMasjidsByUserId(req.params.userId);
            return res.status(200).json(
                response('Masjids fetched successfully', true, 200, 1, masjids)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Update FCM token
    async updateFcmToken(req: Request, res: Response) {
        try {
            const { fcmToken } = req.body;
            const masjidId = req.body.azaanClockId;

            const masjid = await masjidService.updateFcmToken(masjidId, fcmToken);
            if (!masjid) {
                return res.status(404).json(
                    response('Masjid not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('FCM token updated successfully', true, 200, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Update masjid status
    async updateStatus(req: Request, res: Response) {
        try {
            const { masjidId, status } = req.body;
            const masjid = await masjidService.updateStatus(masjidId, status);
            if (!masjid) {
                return res.status(404).json(
                    response('Masjid not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Status updated successfully', true, 200, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Search masjids
    async searchMasjids(req: Request, res: Response) {
        try {
            const searchTerm = req.query.q as string;
            if (!searchTerm) {
                return res.status(400).json(
                    response('Search term is required', false, 400, 0, null)
                );
            }
            const masjids = await masjidService.searchMasjids(searchTerm);
            return res.status(200).json(
                response('Search results fetched successfully', true, 200, 1, masjids)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Find nearby masjids
    async findNearbyMasjids(req: Request, res: Response) {
        try {
            const { lat, lng, maxDistanceKm } = req.query;

            if (!lat || !lng) {
                return res.status(400).json(
                    response('Latitude and longitude are required', false, 400, 0, null)
                );
            }

            const masjids = await masjidService.findNearbyMasjids(
                lat as string,
                lng as string,
                maxDistanceKm ? parseFloat(maxDistanceKm as string) : undefined
            );

            return res.status(200).json(
                response('Nearby masjids fetched successfully', true, 200, 1, masjids)
            );
        } catch (error: any) {
            throw error;
        }
    }

    async registerMasjid(req: Request, res: Response) {
        try {
            console.log("Registering masjid with body:", req.body);


            const masjid: IMasjid & { imamPassword: string, status: boolean, isActive: boolean } = req.body.masjid;
            const { action } = req.body;

            if (!masjid) {
                return res.status(400).json(
                    response('Masjid data is required', false, 400, 0, null)
                );
            }

            if (!action) {
                return res.status(400).json(
                    response('Action is required', false, 400, 0, null)
                );
            }

            switch (action) {
                case 'create': {
                    const newMasjid = await masjidService.createMasjid(masjid);

                    const imam = await imamService.createImam(
                        {
                            imamId: masjid.masjidId,
                            name: masjid.masjidName,
                            password: masjid.imamPassword,
                            isActive: masjid.isActive || false,

                        }
                    )
                    return res.status(200).json(
                        response('Masjid registered successfully', true, 200, 1, { masjid: newMasjid, imam })
                    );

                }
                    break;
                case 'updateIsActive': {
                    const updatedIsActive = await imamService.updateImamIsActive(masjid.masjidId, masjid.isActive || false)
                    return res.status(200).json(
                        response('Imam is updated successfully', true, 200, 1, updatedIsActive)
                    );
                }
                    break;
                case 'update': {
                    const updatedMasjid = await masjidService.updateMasjid(masjid.masjidId, masjid);
                    const updatedImam = await imamService.updateImam(masjid.masjidId,
                        {
                            name: masjid.masjidName,
                            password: masjid.imamPassword,
                            isActive: masjid.isActive || false,
                        })

                    return res.status(200).json(
                        response('Masjid updated successfully', true, 200, 1, updatedMasjid)
                    );
                }
                    break;
                case 'updateLanguage': {
                    const updatedMasjid = await masjidService.updateMasjid(masjid.masjidId, masjid);

                    return res.status(200).json(
                        response('Masjid updated successfully', true, 200, 1, updatedMasjid)
                    );
                }
                    break;
                case 'updatePassword': {
                    const updatedImam = await imamService.changePassword(masjid.masjidId, masjid.imamPassword);
                    return res.status(200).json(
                        response('Masjid updated successfully', true, 200, 1, updatedImam)
                    );

                }
                    break;
                case 'updateSurahFatihaSetting': {
                    console.log(masjid.masjidId, masjid);
                    const updatedMasjid = await masjidService.updateMasjid(masjid.masjidId, masjid);
                    return res.status(200).json(
                        response('Surah fatiha setting updated successfully', true, 200, 1, updatedMasjid)
                    );

                }
                    break;
                default: {
                    return res.status(400).json(
                        response('Invalid action', false, 400, 0, null)
                    );
                }
            }

        } catch (error: any) {
            throw error;
        }
    }

    async removeFcmToken(req: Request, res: Response) {
        try {
            const { masjidId, fcmToken } = req.body;
            if (!masjidId) {
                return res.status(400).json(
                    response('Masjid ID is required', false, 400, 0, null)
                );
            }

            const masjid = await masjidService.removeFcmToken(masjidId, fcmToken);
            if (!masjid) {
                return res.status(404).json(
                    response('Masjid not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('FCM token removed successfully', true, 200, 1, masjid)
            );
        } catch (error: any) {
            throw error;
        }
    }

    async callToSync(req: Request, res: Response) {
        try {
            const masjidId = req.body.masjidId;
            console.log("masjidId in calltosync : ", masjidId);

            const masjid = await masjidService.getMasjidByMasjidId(masjidId);
            console.log(masjid);
            
            if (masjid?.tokens) {
                console.log(masjid?.tokens);
                
                for (const token of masjid.tokens) {
                    sendPushyNotification(token, 'Sync Required',
                        'please sync to get the latest data.',
                        {
                            masjidId: masjidId,
                            token: token,
                            salahId: null,
                            action: 'CALL_TO_SYNC',
                            prayerType: null
                        }
                    );
                }
            }
            
            return res.status(200).json(
                response('Notification sent successfully', true, 200, 1, null)
            );
        } catch (error: any) {
            throw error;
        }
    }
}

export default new MasjidController();
