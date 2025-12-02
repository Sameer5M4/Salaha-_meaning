import { UserMasjid } from "./user-masjid.model";
import { IUserMasjid } from "./user-masjid.interface";
import { PointsAndRewardsApi } from "../../common/utils/HttpClient";
import { log } from "console";
import { Masjid } from "../masjid/masjid.model"

export class UserMasjidService {

 /*   async addMasjidIdToUserId(userId: string, masjidId: string): Promise<IUserMasjid | null> {
        try {
            const userMasjid = await UserMasjid.findOne({ userId });
            const masjid = await Masjid.findOne({ masjidId });
            if (!masjid) {
                // return null;
                throw new Error("Masjid Not Available");
            }
            if (userMasjid) {
                if (userMasjid.masjidId.includes(masjidId)) {
                    return userMasjid;
                }

                userMasjid.masjidId.push(masjidId);
                userMasjid.masjidIdsDetail.push({ masjidId, isFavorite: false });
                try {
                    const res = await PointsAndRewardsApi.post("/masjid-point-transaction/subscribe", {
                        userId,
                        masjidId,
                        masjidName: masjid.masjidName
                    });
		    console.log(res);
                }
                catch (e) {
                    console.log(e)
                }
                // console.log(res);
                return await userMasjid.save();
            } else {
                const newUserMasjid = new UserMasjid({ userId, masjidId: [masjidId], masjidIdsDetail: [{ masjidId, isFavorite: false }] });
                return await newUserMasjid.save();
            }
        } catch (error) {
            console.log(error);
            throw error;
        }
    }*/

            async addMasjidIdToUserId(userId: string, masjidId: string): Promise<IUserMasjid | null> {
        try {
            // Parallel fetch for better performance
            const [userMasjid, masjid] = await Promise.all([
                UserMasjid.findOne({ userId }),
                Masjid.findOne({ masjidId })
            ]);
            console.log("masjid : ", masjid);
            
            if (!masjid) {
                throw new Error("Masjid Not Available");
            }
            
            // Check if user already subscribed to this masjid
            if (userMasjid?.masjidId.includes(masjidId)) {
                return userMasjid;
            }
            
            let result;
            
            if (userMasjid) {
                // Add new masjid to existing subscriptions
                userMasjid.masjidId.push(masjidId);
                userMasjid.masjidIdsDetail.push({ masjidId, isFavorite: false });
                result = userMasjid;
            } else {
                // Create first-time subscription
                result = new UserMasjid({
                    userId,
                    masjidId: [masjidId],
                    masjidIdsDetail: [{ masjidId, isFavorite: false }]
                });
            }
            
            // Save subscription
            const savedResult = await result.save();
            console.log("savedResult",savedResult);
            
            // Award points (non-blocking)
            const res = await PointsAndRewardsApi.post("/masjid-point-transaction/subscribe", {
                userId,
                masjidId,
                masjidName: masjid.masjidName
            }).catch(error => {
                console.error("Failed to award subscription points:", error);
            });
            console.log("response from P&R : ", res);
            
            return savedResult;
        } catch (error) {
            console.error("Error in addMasjidIdToUserId:", error);
            throw error;
        }
    }

    async getMasjidIdsByUserId(userId: string): Promise<string[] | null> {
        try {
            const userMasjid = await UserMasjid.findOne({ userId }).select('masjidId').lean();
            return userMasjid ? userMasjid.masjidId : null;
        } catch (error) {
            throw error;
        }
    }
    async getDetailMasjidIdsByUserId(userId: string): Promise<any | null> {
        try {
            const userMasjid = await UserMasjid.findOne({ userId }, { _id: 0, masjidIdsDetail:1 }).lean();
            return userMasjid?.masjidIdsDetail ? userMasjid.masjidIdsDetail : null;
        } catch (error) {
            throw error;
        }
    }

    async updateIsFavorite(userId: string, masjidId: string, isFavorite: boolean){
        const userMasjid = await UserMasjid.findOne({ userId });
        if (!userMasjid) return null;

        const masjidDetail = userMasjid.masjidIdsDetail.find(m => m.masjidId === masjidId);
        if (!masjidDetail) return null;

        masjidDetail.isFavorite = isFavorite;

        await userMasjid.save();
        return masjidDetail;
    };

    async removeMasjidIdFromUserId(userId: string, masjidId: string): Promise<IUserMasjid | null> {
        try {
            const userMasjid = await UserMasjid.findOne({ userId });
            if (userMasjid) {
                const index = userMasjid.masjidId.indexOf(masjidId);
                        
                userMasjid.masjidId = userMasjid.masjidId.filter((id) => id !== masjidId);
                userMasjid.masjidIdsDetail = userMasjid.masjidIdsDetail.filter(
                    (m) => m.masjidId !== masjidId
                );

                if (index > -1) {
                    // userMasjid.masjidId.splice(index, 1);
                    try {
                        const res = await PointsAndRewardsApi.post("/masjid-point-transaction/unSubscribe", {
                            userId,
                            masjidId,
                        });
                    } catch (e) {
                        console.log(e)
                    }

                    return await userMasjid.save();
                }
            }
            return null;
        } catch (error) {
            throw error;
        }
    }
}
export default new UserMasjidService();
