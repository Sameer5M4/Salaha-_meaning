
import express, { Router } from 'express';
import SalahHistoryController from './salah-history.controller';
import auth from '../../common/middleware/auth';
import { serverAuthMiddleware } from '../../common/middleware/serverAuth';


class SalahHistory {
    private router: Router;
    constructor() {
        this.router = express.Router();
    }
    private initializeRoute(): void {
        this.router.get('/:id', auth(['USER', 'ADMIN', 'IMAM', "MASJID"]), SalahHistoryController.getSalahHistoryById);
        this.router.post('/', auth(['USER', 'ADMIN', 'IMAM', "MASJID"]), SalahHistoryController.getSalahHistoryWithFilters);
        this.router.post('/feedback', auth(['IMAM']), SalahHistoryController.updateReview);
    }

    public getRoutes(): Router {
        this.initializeRoute();
        return this.router;
    }
}

export default new SalahHistory().getRoutes();