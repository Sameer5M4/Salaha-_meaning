import { Router } from 'express';
import SalahTransactionController from './salah-transaction-report.controller';

const router = Router();

// Time-based transaction endpoints
router.get('/today', SalahTransactionController.getTodayTransactions);
router.get('/weekly', SalahTransactionController.getWeeklyTransactions);
router.get('/monthly', SalahTransactionController.getMonthlyTransactions);
router.get('/yearly', SalahTransactionController.getYearlyTransactions);

// Custom range and pagination
router.get('/range', SalahTransactionController.getTransactionsByRange);
router.get('/paginated', SalahTransactionController.getTransactionsWithPagination);

// Aggregation and analytics
router.get('/masjid-wise-aggregation', SalahTransactionController.getMasjidWiseAggregation);
router.get('/dashboard-stats', SalahTransactionController.getDashboardStats);

// Helper endpoints for dropdowns/filters
router.get('/masjids', SalahTransactionController.getAllMasjidIds);
router.get('/prayer-types', SalahTransactionController.getAllPrayerTypes);

export default router;

// Usage in main app.js/index.js:
// import salahTransactionRoutes from './routes/salah-transaction.routes';
// app.use('/api/transactions', salahTransactionRoutes);