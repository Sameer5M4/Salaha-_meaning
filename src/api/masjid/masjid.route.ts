import express, { Router } from 'express';
import MasjidController from './masjid.controller';
import auth from '../../common/middleware/auth';
import { serverAuthMiddleware } from '../../common/middleware/serverAuth';


class Masjid {
    private router: Router;
    constructor() {
        this.router = express.Router();
    }
    private initializeRoute(): void {
        this.router.post('/register', serverAuthMiddleware, MasjidController.registerMasjid);  // Create Masjid
        this.router.get('/', auth(['USER']), MasjidController.getAllMasjids);  // Get all Masjid
        this.router.post('/', auth(['USER']), MasjidController.getAllMasjids);  // Get all Masjid
        this.router.post('/update-fcm', MasjidController.updateFcmToken)
        this.router.post('/rem-token', MasjidController.removeFcmToken);  // Get Masjid by user
        this.router.get('/get-credits', auth(["IMAM"]), MasjidController.getMasjidCredits);  // Get Masjid by user  // Get Masjid by user
        this.router.get('/select-box', MasjidController.getMasjidSelectBox);  // Get Masjid select box
        this.router.post('/call-to-sync', MasjidController.callToSync);

    }

    public getRoutes(): Router {
        this.initializeRoute();
        return this.router;
    }
}

export default new Masjid().getRoutes();