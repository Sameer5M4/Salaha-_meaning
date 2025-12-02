import { Request, Response } from 'express';
import salahTransactionService from './salah-transaction.service';
import response from '../../common/utils/response';


class SalahTransactionController {
    // Create a new salah transaction
    async createSalahTransaction(req: Request, res: Response) {
        try {
            const transaction = await salahTransactionService.createSalahTransaction(req.body);
            return res.status(201).json(
                response('Salah transaction created successfully', true, 201, 1, transaction)
            );
        } catch (error: any) {
            throw error;
        }
    }


    async getAnalyticsByTimePeriod(req: Request, res: Response) {
        try {
            const { startDate, endDate, masjidId, period } = req.body;
            const analytics = await salahTransactionService.getAnalyticsByTimePeriod(masjidId, period, startDate, endDate, );
            return res.status(200).json(
                response('Analytics fetched successfully', true, 200, 1, analytics)
            );
        } catch (error: any) {
            throw error;
        }
    }



    // Get salah transactions by masjidId
    async getSalahTransactionsByMasjidId(req: Request, res: Response) {
        try {
            const transactions = await salahTransactionService.getSalahTransactionsByMasjidId(req.params.masjidId);
            return res.status(200).json(
                response('Salah transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah transactions by prayer type
    async getSalahTransactionsByPrayerType(req: Request, res: Response) {
        try {
            const transactions = await salahTransactionService.getSalahTransactionsByPrayerType(req.params.prayerType);
            return res.status(200).json(
                response('Salah transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah transactions by masjidId and prayer type
    async getSalahTransactionsByMasjidAndPrayer(req: Request, res: Response) {
        try {
            const { masjidId, prayerType } = req.params;
            const transactions = await salahTransactionService.getSalahTransactionsByMasjidAndPrayer(masjidId, prayerType);
            return res.status(200).json(
                response('Salah transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get monthly transactions
    async getMonthlyTransactions(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const { year, month } = req.query;

            if (!year || !month) {
                return res.status(400).json(
                    response('Year and month are required', false, 400, 0, null)
                );
            }

            const transactions = await salahTransactionService.getMonthlyTransactions(
                masjidId,
                parseInt(year as string),
                parseInt(month as string)
            );

            return res.status(200).json(
                response('Monthly transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get current month transactions
    async getCurrentMonthTransactions(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const transactions = await salahTransactionService.getCurrentMonthTransactions(masjidId);
            return res.status(200).json(
                response('Current month transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get transactions by date range
    async getTransactionsByDateRange(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const { startDate, endDate } = req.query;

            if (!startDate || !endDate) {
                return res.status(400).json(
                    response('Start date and end date are required', false, 400, 0, null)
                );
            }

            const transactions = await salahTransactionService.getSalahTransactionsByDateRange(
                masjidId,
                new Date(startDate as string),
                new Date(endDate as string)
            );

            return res.status(200).json(
                response('Transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get transactions for last N days
    async getTransactionsLastNDays(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const { days } = req.query;

            if (!days) {
                return res.status(400).json(
                    response('Number of days is required', false, 400, 0, null)
                );
            }

            const transactions = await salahTransactionService.getTransactionsLastNDays(
                masjidId,
                parseInt(days as string)
            );

            return res.status(200).json(
                response('Transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get current week transactions
    async getCurrentWeekTransactions(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const transactions = await salahTransactionService.getCurrentWeekTransactions(masjidId);
            return res.status(200).json(
                response('Current week transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get current year transactions
    async getCurrentYearTransactions(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const transactions = await salahTransactionService.getCurrentYearTransactions(masjidId);
            return res.status(200).json(
                response('Current year transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get cost analytics by masjidId
    async getCostAnalyticsByMasjidId(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const analytics = await salahTransactionService.getCostAnalyticsByMasjidId(masjidId);
            return res.status(200).json(
                response('Cost analytics fetched successfully', true, 200, 1, analytics)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get monthly analytics
    async getMonthlyAnalytics(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const { year, month } = req.query;

            if (!year || !month) {
                return res.status(400).json(
                    response('Year and month are required', false, 400, 0, null)
                );
            }

            const analytics = await salahTransactionService.getMonthlyAnalytics(
                masjidId,
                parseInt(year as string),
                parseInt(month as string)
            );

            return res.status(200).json(
                response('Monthly analytics fetched successfully', true, 200, 1, analytics)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get cost analytics by prayer type
    async getCostAnalyticsByPrayerType(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const analytics = await salahTransactionService.getCostAnalyticsByPrayerType(masjidId);
            return res.status(200).json(
                response('Cost analytics by prayer type fetched successfully', true, 200, 1, analytics)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get daily breakdown for month
    async getDailyBreakdownForMonth(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const { year, month } = req.query;

            if (!year || !month) {
                return res.status(400).json(
                    response('Year and month are required', false, 400, 0, null)
                );
            }

            const breakdown = await salahTransactionService.getDailyBreakdownForMonth(
                masjidId,
                parseInt(year as string),
                parseInt(month as string)
            );

            return res.status(200).json(
                response('Daily breakdown fetched successfully', true, 200, 1, breakdown)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Search salah transactions
    async searchSalahTransactions(req: Request, res: Response) {
        try {
            const searchTerm = req.query.q as string;
            const masjidId = req.query.masjidId as string;

            if (!searchTerm) {
                return res.status(400).json(
                    response('Search term is required', false, 400, 0, null)
                );
            }

            const transactions = await salahTransactionService.searchSalahTransactions(searchTerm, masjidId);
            return res.status(200).json(
                response('Search results fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get recent transactions
    async getRecentSalahTransactions(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

            const transactions = await salahTransactionService.getRecentSalahTransactions(masjidId, limit);
            return res.status(200).json(
                response('Recent transactions fetched successfully', true, 200, 1, transactions)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get total cost by masjidId
    async getTotalCostByMasjidId(req: Request, res: Response) {
        try {
            const { masjidId } = req.params;
            const totalCost = await salahTransactionService.getTotalCostByMasjidId(masjidId);
            return res.status(200).json(
                response('Total cost fetched successfully', true, 200, 1, { totalCost })
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get transactions with filters and pagination


    // Get cost breakdown for a specific transaction
    async getCostBreakdown(req: Request, res: Response) {
        try {
            const { historyId } = req.params;
            const breakdown = await salahTransactionService.getCostBreakdown(historyId);
            return res.status(200).json(
                response('Cost breakdown fetched successfully', true, 200, 1, breakdown)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Recalculate all costs (utility endpoint)
    async recalculateAllCosts(req: Request, res: Response) {
        try {
            const result = await salahTransactionService.recalculateAllCosts();
            return res.status(200).json(
                response('Costs recalculated successfully', true, 200, 1, result)
            );
        } catch (error: any) {
            throw error;
        }
    }
}

export default new SalahTransactionController();