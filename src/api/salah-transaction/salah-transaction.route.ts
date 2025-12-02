
import express, { Router } from 'express';
import SalahTransactionController from './salah-transaction.controller';
import auth from '../../common/middleware/auth';
import { serverAuthMiddleware } from '../../common/middleware/serverAuth';


class SalahHistory {
    private router: Router;
    constructor() {
        this.router = express.Router();
    }
    private initializeRoute(): void {
        this.router.post('/', SalahTransactionController.getAnalyticsByTimePeriod);

    }

    public getRoutes(): Router {
        this.initializeRoute();
        return this.router;
    }
}

export default new SalahHistory().getRoutes();