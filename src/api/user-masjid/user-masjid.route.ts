
import express, { Router } from 'express';
import UserMasjidController from './user-masjid.controller';
import auth from '../../common/middleware/auth';
import { serverAuthMiddleware } from '../../common/middleware/serverAuth';


class UserMasjid {
    private router: Router;
    constructor() {
        this.router = express.Router();
    }
    private initializeRoute(): void {
        this.router.post('/subscribe', auth(['USER', 'ADMIN', 'IMAM', "MASJID"]), UserMasjidController.addMasjidIdToUserId);
        this.router.get('/get/:userId', auth(['USER', 'ADMIN', 'IMAM', "MASJID"]), UserMasjidController.getMasjidIdsByUserId);
        this.router.post('/get-detail', auth(['USER', 'ADMIN', 'IMAM', "MASJID"]), UserMasjidController.getDetailMasjidIdsByUserId);
        this.router.post('/unsubscribe', auth(['USER', 'ADMIN', 'IMAM', "MASJID"]), UserMasjidController.removeMasjidIdFromUserId);
        this.router.post("/update-isfavorite", auth(['USER', 'ADMIN', 'IMAM', "MASJID"]), UserMasjidController.updateIsFavorite);
        
    }

    public getRoutes(): Router {
        this.initializeRoute();
        return this.router;
    }
}

export default new UserMasjid().getRoutes();