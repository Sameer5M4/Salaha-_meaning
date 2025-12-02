import { PointsAndRewardsApi } from "../../utils/HttpClient";


class PointsAndRewardService {

    async activityPointTransaction(data: any) {
        try {
            await PointsAndRewardsApi.post('/activiy-point-transaction/service-transaction', data)

        } catch (error) {
            throw error;
        };
    }

}
export default new PointsAndRewardService();