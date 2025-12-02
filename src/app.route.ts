import { Router, Request, Response } from "express";
import MasjidRoute from "./api/masjid/masjid.route";
import ImamRoute from "./api/imam/imam.route";
import SalahHistoryRoute from "./api/salah-history/salah-history.route";
import UserMasjidRoute from "./api/user-masjid/user-masjid.route";
import AudioRoute from "./api/audio/audio.route";
import SalahTransactionRoute from "./api/salah-transaction/salah-transaction.route";
import transaction from "./api/salah-transaction/salah-transaction-report.route";


class ApiRoute {
    private router: Router;
    constructor() {
        this.router = Router();
    }
    private useRoutes() {
        this.router.use("/audio",AudioRoute);
        this.router.use("/masjid", MasjidRoute);
        this.router.use("/imam", ImamRoute);
        this.router.use("/salah-history", SalahHistoryRoute);
        this.router.use("/user-masjid", UserMasjidRoute);
        this.router.use("/salah-transaction", SalahTransactionRoute);
        this.router.use("/transactions", transaction);
    }
    public getRoutes() {
        this.useRoutes();
        return this.router;
    }
}

export default new ApiRoute().getRoutes(); //
