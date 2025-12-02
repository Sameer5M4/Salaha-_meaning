import UserMasjidService from '../user-masjid/user-masjid.service';
import { IMasjid } from './masjid.interface';
import { Masjid } from './masjid.model';
class MasjidService {
    // Create a new masjid
    async createMasjid(masjidData: Omit<IMasjid, '_id'>): Promise<IMasjid> {
        try {
            const masjidCheck = await Masjid.find({
                $or: [
                    { masjidId: masjidData.masjidId },
                ]
            });

            if (masjidCheck.length > 0) {
                throw new Error('Masjid ID  already exists');
            }

            const masjid = new Masjid({ ...masjidData });
            const savedMasjid = await masjid.save();
            return savedMasjid;
        } catch (error) {
            throw (error);
        }
    }

    // Get all masjids
    async getAllMasjids(
        selectBox: boolean = false,
        userId: string
    ): Promise<IMasjid[]> {
        try {
            const query = Masjid.find();

            if (selectBox) {
                query.select('masjidId masjidName imageUrl');
            } else {
                const fieldsToSelect = 'masjidId masjidName masjidAddress city imageUrl primaryLanguage localLanguage';
                query.select(fieldsToSelect);
            }

            const userMasjidIds = await UserMasjidService.getMasjidIdsByUserId(userId);

            const masjids = await query.exec();
            return masjids.map(masjid => {
                const plainMasjid = masjid.toObject();
                return {
                    ...plainMasjid,
                    isSubscribed: userMasjidIds ? userMasjidIds.includes(plainMasjid.masjidId) : false
                };
            });

        } catch (error) {
            throw error;
        }
    }

    async getMasjidSelectBox(): Promise<IMasjid[]> {
        try {
            const query = Masjid.find();
            query.select('masjidId masjidName imageUrl masjidAddress city');
            const masjids = await query.exec();
            return masjids;
        } catch (error) {
            throw error;
        }
    }

    // Get a masjid by ID
    async getMasjidById(id: string): Promise<IMasjid | null> {
        try {
            const query = Masjid.findById(id).lean();

            const fieldsToSelect = 'masjidId masjidName masjidAddress city imageUrl primaryLanguage localLanguage lat lng';
            query.select(fieldsToSelect);


            const masjid = await query.exec();
            return masjid as IMasjid | null;
        } catch (error) {
            throw error;
        }
    }

    // Get a masjid by masjidId
    async getMasjidByMasjidId(masjidId: string): Promise<IMasjid | null> {
        try {
            const query = Masjid.findOne({ masjidId }).lean();
            const fieldsToSelect = 'masjidId masjidName masjidAddress isSurahFatihaEnabled city imageUrl primaryLanguage localLanguage lat lng fcmToken tokens credits';
            query.select(fieldsToSelect);

            const masjid = await query.exec();
            return masjid as IMasjid | null;
        } catch (error) {
            throw error;
        }
    }

    // Update a masjid by ID
    async updateMasjid(masjidId: string, updatedData: Partial<IMasjid>): Promise<IMasjid | null> {
        try {
            const check = await Masjid.find({ masjidId }).lean();
            if (!check) { 
                throw new Error('Masjid not found');
            }

            const updatedMasjid = await Masjid.findOneAndUpdate(
                { masjidId },
                { ...updatedData },
                { new: true, lean: true }
            );

            return updatedMasjid as IMasjid | null;
        } catch (error) {
            throw error;
        }
    }

    // Soft delete a masjid by ID
    async softDeleteMasjid(id: string): Promise<any | null> {
        try {
            const updatedMasjid = await Masjid.deleteOne({ _id: id });
            return updatedMasjid;
        } catch (error) {
            throw error;
        }
    }

    // Get masjids by city
    async getMasjidsByCity(city: string): Promise<IMasjid[]> {
        try {
            const where = { city }
            const query = Masjid.find(where);


            const fieldsToSelect = 'masjidId masjidName masjidAddress city imageUrl primaryLanguage localLanguage lat lng';
            query.select(fieldsToSelect);


            const masjids = await query.exec();
            return masjids;
        } catch (error) {
            throw error;
        }
    }

    // Get masjids by userId
    async getMasjidsByUserId(userId: string): Promise<IMasjid[]> {
        try {
            const where = { userId }
            const query = Masjid.find(where);


            const fieldsToSelect = 'masjidId masjidName masjidAddress city imageUrl primaryLanguage localLanguage lat lng';
            query.select(fieldsToSelect);


            const masjids = await query.exec();
            return masjids;
        } catch (error) {
            throw error;
        }
    }

    // Update FCM token
    async updateFcmToken(masjidId: string, fcmToken: string): Promise<IMasjid | null> {
        try {
            const check = await Masjid.findOne({ masjidId: masjidId }).lean();

            if (!check) {
                throw new Error('Masjid not found');
            }

            const updatedMasjid = await Masjid.findOneAndUpdate(
                { masjidId },
                [
                    {
                        $set: {
                            tokens: {
                                $cond: {
                                    if: { $in: [fcmToken, { $ifNull: ["$tokens", []] }] },
                                    then: { $ifNull: ["$tokens", []] },
                                    else: {
                                        $concatArrays: [
                                            { $ifNull: ["$tokens", []] },
                                            [fcmToken]
                                        ]
                                    }
                                }
                            }
                        }
                    },
                    {
                        $set: {
                            tokens: { $slice: ["$tokens", -5] } // Keep last 5 tokens
                        }
                    }
                ],
                { new: true, lean: true }
            );

            return updatedMasjid as IMasjid | null;
        } catch (error) {
            throw error;
        }
    }

    // Update status
    async updateStatus(masjidId: string, status: string): Promise<IMasjid | null> {
        try {
            const check = await Masjid.findOne({ masjidId }).lean();

            if (!check) {
                throw new Error('Masjid not found');
            }

            const updatedMasjid = await Masjid.findOneAndUpdate(
                { masjidId },
                { status },
                { new: true, lean: true }
            );

            return updatedMasjid as IMasjid | null;
        } catch (error) {
            throw error;
        }
    }

    // Search masjids
    async searchMasjids(searchTerm: string): Promise<IMasjid[]> {
        try {
            const regex = new RegExp(searchTerm, 'i');
            const query = Masjid.find({
                $and: [
                    {
                        $or: [
                            { masjidName: regex },
                            { masjidAddress: regex },
                            { city: regex }
                        ]
                    }
                ]
            });
            const fieldsToSelect = 'masjidId masjidName masjidAddress city imageUrl primaryLanguage localLanguage lat lng';
            query.select(fieldsToSelect);

            const masjids = await query.exec();
            return masjids;
        } catch (error) {
            throw error;
        }
    }

    // Find nearby masjids
    async findNearbyMasjids(lat: string, lng: string, maxDistanceKm: number = 5): Promise<IMasjid[]> {
        try {

            const query = Masjid.find();

            const fieldsToSelect = 'masjidId masjidName masjidAddress city imageUrl primaryLanguage localLanguage lat lng';
            query.select(fieldsToSelect);


            const allMasjids = await query.exec();
            const userLat = parseFloat(lat);
            const userLng = parseFloat(lng);

            // Filter masjids by distance
            return allMasjids.filter(masjid => {
                const masjidLat = parseFloat(masjid.lat);
                const masjidLng = parseFloat(masjid.lng);

                // Calculate distance using Haversine formula
                const distance = this.calculateDistance(userLat, userLng, masjidLat, masjidLng);
                return distance <= maxDistanceKm;
            });
        } catch (error) {
            throw error;
        }
    }

    // Helper method to calculate distance between two points in kilometers
    private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371; // Radius of the earth in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c; // Distance in km
        return distance;
    }

    private deg2rad(deg: number): number {
        return deg * (Math.PI / 180);
    }

    async removeFcmToken(masjidId: string, fcmToken: string): Promise<IMasjid | null> {
        try {
            const check = await Masjid.findOne({ masjidId: masjidId }).lean();

            if (!check) {
                throw new Error('Masjid not found');
            }

            const updatedMasjid = await Masjid.findOneAndUpdate(
                { masjidId },
                {
                    $pull: { tokens: fcmToken }
                },
                { new: true, lean: true }
            );

            return updatedMasjid as IMasjid | null;
        } catch (error) {
            throw error;
        }
    }
    async getMasjidCredits(masjidId: string) {
        try {
            const masjid = await Masjid.findOne({ masjidId }, { credits: 1, _id: 0 });

            if (!masjid) {
                throw new Error('Masjid not found');
            }

            // Ensure default credits if missing (for backward compatibility)
            if (!masjid.credits) {
                return {
                    available: 0,
                    total_purchased: 0,
                    total_used: 0,
                    last_updated: null
                };
            }

            return masjid.credits;
        }
        catch (error) {
            throw error
        }
    }

    async updateCreditsAfterUsage(masjidId: string, creditsToDeduct: number = 1) {
        try {
            const masjid = await Masjid.findOne({ masjidId });

            if (!masjid) {
                throw new Error('Masjid not found');
            }

            if (!masjid.credits) {
                masjid.credits = {
                    available: 0,
                    total_purchased: 0,
                    total_used: 0,
                    last_updated: new Date(),
                };
            }

            masjid.credits.total_used = (masjid.credits.total_used || 0) + creditsToDeduct;
            masjid.credits.available = (masjid.credits.available || 0) - creditsToDeduct;
            masjid.credits.last_updated = new Date();

            await masjid.save();
        }
        catch (error) {
            throw error
        }
    }
}

export const masjidService = new MasjidService();