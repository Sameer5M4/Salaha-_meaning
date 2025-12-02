import { Request, Response } from 'express';
import SalahTransactionService from './salah-transaction-report.service';

class SalahTransactionController {

    /**
     * GET /api/transactions/today
     * Get today's transactions
     */
    async getTodayTransactions(req: Request, res: Response) {
        try {
            const { masjidId,prayerType } = req.query;
            console.log(req.query);


            const result = await SalahTransactionService.getTodayTransactions(
                masjidId as string,
                prayerType as string
            );

            res.status(200).json({
                success: true,
                message: 'Today\'s transactions retrieved successfully',
                ...result
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/weekly
     * Get weekly transactions
     */
    async getWeeklyTransactions(req: Request, res: Response) {
        try {
            const { masjidId,prayerType } = req.query;

            const result = await SalahTransactionService.getWeeklyTransactions(
                masjidId as string,
                prayerType as string
            );

            res.status(200).json({
                success: true,
                message: 'Weekly transactions retrieved successfully',
                ...result
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/monthly
     * Get monthly transactions
     */
    async getMonthlyTransactions(req: Request, res: Response) {
        try {
            const { masjidId, month, year,prayerType } = req.query;

            const result = await SalahTransactionService.getMonthlyTransactions(
                masjidId as string,
                prayerType as string,
                month ? parseInt(month as string) : undefined,
                year ? parseInt(year as string) : undefined
            );

            res.status(200).json({
                success: true,
                message: 'Monthly transactions retrieved successfully',
                ...result
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/yearly
     * Get yearly transactions
     */
    async getYearlyTransactions(req: Request, res: Response) {
        try {
            const { masjidId, year ,prayerType} = req.query;

            const result = await SalahTransactionService.getYearlyTransactions(
                masjidId as string,
                prayerType as string,
                year ? parseInt(year as string) : undefined
            );

            res.status(200).json({
                success: true,
                message: 'Yearly transactions retrieved successfully',
                ...result
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/range
     * Get transactions by custom date range
     */
    async getTransactionsByRange(req: Request, res: Response) {
        try {
            const { masjidId, startDate, endDate, prayerType } = req.query;

            const filters: any = {
                masjidId: masjidId as string,
                prayerType: prayerType as string
            };

            if (startDate) {
                filters.startDate = new Date(startDate as string);
            }
            if (endDate) {
                filters.endDate = new Date(endDate as string);
            }

            const result = await SalahTransactionService.getTransactionsByDateRange(
                filters,
                'custom'
            );

            res.status(200).json({
                success: true,
                message: 'Transactions retrieved successfully',
                ...result
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/paginated
     * Get transactions with pagination
     */
    async getTransactionsWithPagination(req: Request, res: Response) {
        try {
            const {
                masjidId,
                startDate,
                endDate,
                prayerType,
                page = '1',
                limit = '10'
            } = req.query;

            const filters: any = {
                masjidId: masjidId as string,
                prayerType: prayerType as string
            };

            if (startDate) {
                filters.startDate = new Date(startDate as string);
            }
            if (endDate) {
                filters.endDate = new Date(endDate as string);
            }

            const result = await SalahTransactionService.getTransactionsWithPagination(
                filters,
                parseInt(page as string),
                parseInt(limit as string),
                'paginated'
            );

            res.status(200).json({
                success: true,
                message: 'Transactions retrieved successfully',
                ...result
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error?.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/masjid-wise-aggregation
     * Get masjid-wise aggregated data
     */
    async getMasjidWiseAggregation(req: Request, res: Response) {
        try {
            const { startDate, endDate, prayerType } = req.query;

            const filters: any = {
                prayerType: prayerType as string
            };

            if (startDate) {
                filters.startDate = new Date(startDate as string);
            }
            if (endDate) {
                filters.endDate = new Date(endDate as string);
            }

            const result = await SalahTransactionService.getMasjidWiseAggregation(filters);

            res.status(200).json({
                success: true,
                message: 'Masjid-wise aggregation retrieved successfully',
                data: result
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/masjids
     * Get all masjid IDs for dropdown
     */
    async getAllMasjidIds(req: Request, res: Response) {
        try {
            const masjidIds = await SalahTransactionService.getAllMasjidIds();

            res.status(200).json({
                success: true,
                message: 'Masjid IDs retrieved successfully',
                data: masjidIds
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/prayer-types
     * Get all prayer types for dropdown
     */
    async getAllPrayerTypes(req: Request, res: Response) {
        try {
            const prayerTypes = await SalahTransactionService.getAllPrayerTypes();

            res.status(200).json({
                success: true,
                message: 'Prayer types retrieved successfully',
                data: prayerTypes
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: []
            });
        }
    }

    /**
     * GET /api/transactions/dashboard-stats
     * Get dashboard statistics for multiple periods
     */
    async getDashboardStats(req: Request, res: Response) {
        try {
            const { masjidId } = req.query;

            const [today, weekly, monthly, yearly] = await Promise.all([
                SalahTransactionService.getTodayTransactions(masjidId as string),
                SalahTransactionService.getWeeklyTransactions(masjidId as string),
                SalahTransactionService.getMonthlyTransactions(masjidId as string),
                SalahTransactionService.getYearlyTransactions(masjidId as string)
            ]);

            res.status(200).json({
                success: true,
                message: 'Dashboard statistics retrieved successfully',
                data: {
                    today: today.summary,
                    weekly: weekly.summary,
                    monthly: monthly.summary,
                    yearly: yearly.summary
                }
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: {}
            });
        }
    }
}

export default new SalahTransactionController();