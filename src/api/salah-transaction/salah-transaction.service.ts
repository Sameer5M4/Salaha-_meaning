import { ISalahTransaction } from './salah-transaction.interface';
import { SalahTransaction } from './salah-transaction.model';

enum TimePeriod {
    DAILY = 'daily',
    WEEKLY = 'weekly',
    MONTHLY = 'monthly'
}

interface TimePeriodAnalytics {
    period: TimePeriod;
    startDate: Date;
    endDate: Date;
    totalTransactions: number;
    totalWhisperCost: number;
    totalClaudeInputCost: number;
    totalClaudeOutputCost: number;
    totalCost: number;
    totalAudioDuration: number;
    totalProcessedDuration: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    avgCostPerTransaction: number;
    transactions: ISalahTransaction[];
}

class SalahTransactionService {
    // Create a new salah transaction
    async createSalahTransaction(transactionData: Omit<ISalahTransaction, '_id' | 'whisperCost' | 'claudeInputCost' | 'claudeOutputCost' | 'totalCost'>): Promise<ISalahTransaction> {
        try {
            const transactionCheck = await SalahTransaction.find({
                $or: [
                    { historyId: transactionData.historyId },
                ]
            });

            if (transactionCheck.length > 0) {
                throw new Error('Transaction ID already exists');
            }

            // Calculate costs automatically
            const calculatedCosts = this.calculateCosts(
                transactionData.processedAudioDuration,
                transactionData.inputTokens,
                transactionData.outputTokens
            );

            const transaction = new SalahTransaction({
                ...transactionData,
                ...calculatedCosts
            });
            const savedTransaction = await transaction.save();
            return savedTransaction;
        } catch (error) {
            throw (error);
        }
    }

    // Calculate costs based on usage
    private calculateCosts(audioMinutes: number, inputTokens: number, outputTokens: number) {
        // Whisper pricing: $0.006 per minute
        const whisperCost = (audioMinutes / 60) * 0.006;

        // Claude Sonnet 4 pricing per 1M tokens
        const inputCostPer1M = 3.0;   // $3 per 1M input tokens
        const outputCostPer1M = 15.0; // $15 per 1M output tokens

        // Calculate Claude costs
        const claudeInputCost = (inputTokens / 1_000_000) * inputCostPer1M;
        const claudeOutputCost = (outputTokens / 1_000_000) * outputCostPer1M;

        // Total cost
        const totalCost = whisperCost + claudeInputCost + claudeOutputCost;

        return {
            whisperCost: Number(whisperCost.toFixed(6)),
            claudeInputCost: Number(claudeInputCost.toFixed(6)),
            claudeOutputCost: Number(claudeOutputCost.toFixed(6)),
            totalCost: Number(totalCost.toFixed(6))
        };
    }



    // Get a salah transaction by ID
    // Recalculate costs for existing transactions (utility method)
    async recalculateAllCosts(): Promise<{ updated: number, errors: number }> {
        try {
            const transactions = await SalahTransaction.find({}).lean();
            let updated = 0;
            let errors = 0;

            for (const transaction of transactions) {
                try {
                    const calculatedCosts = this.calculateCosts(
                        transaction.processedAudioDuration,
                        transaction.inputTokens,
                        transaction.outputTokens
                    );

                    await SalahTransaction.findByIdAndUpdate(transaction._id, calculatedCosts);
                    updated++;
                } catch (error) {
                    errors++;
                    console.error(`Error updating transaction ${transaction.historyId}:`, error);
                }
            }

            return { updated, errors };
        } catch (error) {
            throw error;
        }
    }

    // Get cost breakdown for a transaction
    async getCostBreakdown(historyId: string): Promise<any> {
        try {
            const transaction = await SalahTransaction.findOne({ historyId }).lean();

            if (!transaction) {
                throw new Error('Transaction not found');
            }

            return {
                historyId: transaction.historyId,
                audioMinutes: transaction.processedAudioDuration,
                inputTokens: transaction.inputTokens,
                outputTokens: transaction.outputTokens,
                costs: {
                    whisper: {
                        rate: '$0.006/minute',
                        minutes: transaction.processedAudioDuration,
                        cost: transaction.whisperCost
                    },
                    claudeInput: {
                        rate: '$3.00/1M tokens',
                        tokens: transaction.inputTokens,
                        cost: transaction.claudeInputCost
                    },
                    claudeOutput: {
                        rate: '$15.00/1M tokens',
                        tokens: transaction.outputTokens,
                        cost: transaction.claudeOutputCost
                    },
                    total: transaction.totalCost
                }
            };
        } catch (error) {
            throw error;
        }
    }


    // Get salah transactions by masjidId
    async getSalahTransactionsByMasjidId(masjidId: string): Promise<ISalahTransaction[]> {
        try {
            const where = { masjidId };
            const query = SalahTransaction.find(where);

            const fieldsToSelect = 'historyId masjidId prayerType salahMeaning rakat audioDuration processedAudioDuration totalCost createdAt';
            query.select(fieldsToSelect);

            const transactions = await query.exec();
            return transactions;
        } catch (error) {
            throw error;
        }
    }


    // Get number of transactions created on the current day
    async getTodaysTransactionCount(): Promise<number> {
        try {
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date();
            endOfDay.setHours(23, 59, 59, 999);

            const count = await SalahTransaction.countDocuments({
                createdAt: {
                    $gte: startOfDay,
                    $lte: endOfDay
                }
            });

            return count;
        } catch (error) {
            throw error;
        }
    }






    // Get salah transactions by prayer type
    async getSalahTransactionsByPrayerType(prayerType: string): Promise<ISalahTransaction[]> {
        try {
            const where = { prayerType };
            const query = SalahTransaction.find(where);

            const fieldsToSelect = 'historyId masjidId prayerType salahMeaning rakat audioDuration processedAudioDuration totalCost createdAt';
            query.select(fieldsToSelect);

            const transactions = await query.exec();
            return transactions;
        } catch (error) {
            throw error;
        }
    }

    // Get salah transactions by masjidId and prayer type
    async getSalahTransactionsByMasjidAndPrayer(masjidId: string, prayerType: string): Promise<ISalahTransaction[]> {
        try {
            const where = { masjidId, prayerType };
            const query = SalahTransaction.find(where);

            const fieldsToSelect = 'historyId masjidId prayerType salahMeaning rakat audioDuration processedAudioDuration totalCost createdAt';
            query.select(fieldsToSelect);

            const transactions = await query.exec();
            return transactions;
        } catch (error) {
            throw error;
        }
    }

    // Get cost analytics for a masjid
    async getCostAnalyticsByMasjidId(masjidId: string): Promise<any> {
        try {
            const analytics = await SalahTransaction.aggregate([
                { $match: { masjidId } },
                {
                    $group: {
                        _id: null,
                        totalTransactions: { $sum: 1 },
                        totalWhisperCost: { $sum: '$whisperCost' },
                        totalClaudeInputCost: { $sum: '$claudeInputCost' },
                        totalClaudeOutputCost: { $sum: '$claudeOutputCost' },
                        totalCost: { $sum: '$totalCost' },
                        totalAudioDuration: { $sum: '$audioDuration' },
                        totalProcessedDuration: { $sum: '$processedAudioDuration' },
                        totalInputTokens: { $sum: '$inputTokens' },
                        totalOutputTokens: { $sum: '$outputTokens' },
                        avgCostPerTransaction: { $avg: '$totalCost' }
                    }
                }
            ]);

            return analytics[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Get cost analytics by prayer type for a masjid
    async getCostAnalyticsByPrayerType(masjidId: string): Promise<any[]> {
        try {
            const analytics = await SalahTransaction.aggregate([
                { $match: { masjidId } },
                {
                    $group: {
                        _id: '$prayerType',
                        transactionCount: { $sum: 1 },
                        totalCost: { $sum: '$totalCost' },
                        avgCost: { $avg: '$totalCost' },
                        totalAudioDuration: { $sum: '$audioDuration' },
                        avgAudioDuration: { $avg: '$audioDuration' }
                    }
                },
                { $sort: { totalCost: -1 } }
            ]);

            return analytics;
        } catch (error) {
            throw error;
        }
    }

    // Get transactions within date range
    async getSalahTransactionsByDateRange(
        masjidId: string,
        startDate: Date,
        endDate: Date
    ): Promise<ISalahTransaction[]> {
        try {
            const where = {
                masjidId,
                createdAt: {
                    $gte: startDate,
                    $lte: endDate
                }
            };
            const query = SalahTransaction.find(where);

            const fieldsToSelect = 'historyId masjidId prayerType audioDuration processedAudioDuration totalCost createdAt';
            query.select(fieldsToSelect);
            query.sort({ createdAt: -1 });

            const transactions = await query.exec();
            return transactions;
        } catch (error) {
            throw error;
        }
    }

    // Get transactions for a specific month and year
    async getMonthlyTransactions(
        masjidId: string,
        year: number,
        month: number // 1-12
    ): Promise<ISalahTransaction[]> {
        try {
            const startDate = new Date(year, month - 1, 1); // month is 0-indexed in Date
            const endDate = new Date(year, month, 0, 23, 59, 59, 999); // Last day of month

            return await this.getSalahTransactionsByDateRange(masjidId, startDate, endDate);
        } catch (error) {
            throw error;
        }
    }

    // Get current month transactions
    async getCurrentMonthTransactions(masjidId: string): Promise<ISalahTransaction[]> {
        try {
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth() + 1; // getMonth() is 0-indexed

            return await this.getMonthlyTransactions(masjidId, year, month);
        } catch (error) {
            throw error;
        }
    }

    // Get transactions for last N days
    async getTransactionsLastNDays(masjidId: string, days: number): Promise<ISalahTransaction[]> {
        try {
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);

            return await this.getSalahTransactionsByDateRange(masjidId, startDate, endDate);
        } catch (error) {
            throw error;
        }
    }

    // Get transactions for current week
    async getCurrentWeekTransactions(masjidId: string): Promise<ISalahTransaction[]> {
        try {
            const now = new Date();
            const startOfWeek = new Date(now);
            startOfWeek.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
            startOfWeek.setHours(0, 0, 0, 0);

            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6); // End of week (Saturday)
            endOfWeek.setHours(23, 59, 59, 999);

            return await this.getSalahTransactionsByDateRange(masjidId, startOfWeek, endOfWeek);
        } catch (error) {
            throw error;
        }
    }

    // Get transactions for current year
    async getCurrentYearTransactions(masjidId: string): Promise<ISalahTransaction[]> {
        try {
            const now = new Date();
            const startOfYear = new Date(now.getFullYear(), 0, 1); // January 1st
            const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999); // December 31st

            return await this.getSalahTransactionsByDateRange(masjidId, startOfYear, endOfYear);
        } catch (error) {
            throw error;
        }
    }

    // Get monthly analytics for a specific masjid
    async getMonthlyAnalytics(
        masjidId: string,
        year: number,
        month: number
    ): Promise<any> {
        try {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0, 23, 59, 59, 999);

            const analytics = await SalahTransaction.aggregate([
                {
                    $match: {
                        masjidId,
                        createdAt: {
                            $gte: startDate,
                            $lte: endDate
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalTransactions: { $sum: 1 },
                        totalWhisperCost: { $sum: '$whisperCost' },
                        totalClaudeInputCost: { $sum: '$claudeInputCost' },
                        totalClaudeOutputCost: { $sum: '$claudeOutputCost' },
                        totalCost: { $sum: '$totalCost' },
                        totalAudioDuration: { $sum: '$audioDuration' },
                        totalProcessedDuration: { $sum: '$processedAudioDuration' },
                        totalInputTokens: { $sum: '$inputTokens' },
                        totalOutputTokens: { $sum: '$outputTokens' },
                        avgCostPerTransaction: { $avg: '$totalCost' }
                    }
                }
            ]);

            return {
                year,
                month,
                ...analytics[0]
            };
        } catch (error) {
            throw error;
        }
    }

    // Get daily breakdown for a month
    async getDailyBreakdownForMonth(
        masjidId: string,
        year: number,
        month: number
    ): Promise<any[]> {
        try {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0, 23, 59, 59, 999);

            const dailyBreakdown = await SalahTransaction.aggregate([
                {
                    $match: {
                        masjidId,
                        createdAt: {
                            $gte: startDate,
                            $lte: endDate
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            day: { $dayOfMonth: '$createdAt' },
                            month: { $month: '$createdAt' },
                            year: { $year: '$createdAt' }
                        },
                        transactionCount: { $sum: 1 },
                        totalCost: { $sum: '$totalCost' },
                        totalAudioDuration: { $sum: '$audioDuration' },
                        avgCost: { $avg: '$totalCost' }
                    }
                },
                { $sort: { '_id.day': 1 } }
            ]);

            return dailyBreakdown;
        } catch (error) {
            throw error;
        }
    }

    // Get flexible date range with optional filters
    async getTransactionsWithFilters(options: {
        masjidId?: string;
        startDate?: Date;
        endDate?: Date;
        prayerType?: string;
        minCost?: number;
        maxCost?: number;
        limit?: number;
        page?: number;
    }): Promise<{ transactions: ISalahTransaction[], totalCount: number }> {
        try {
            const {
                masjidId,
                startDate,
                endDate,
                prayerType,
                minCost,
                maxCost,
                limit = 50,
                page = 1
            } = options;

            // Build match conditions
            const matchConditions: any = {};

            if (masjidId) matchConditions.masjidId = masjidId;
            if (prayerType) matchConditions.prayerType = prayerType;

            if (startDate || endDate) {
                matchConditions.createdAt = {};
                if (startDate) matchConditions.createdAt.$gte = startDate;
                if (endDate) matchConditions.createdAt.$lte = endDate;
            }

            if (minCost !== undefined || maxCost !== undefined) {
                matchConditions.totalCost = {};
                if (minCost !== undefined) matchConditions.totalCost.$gte = minCost;
                if (maxCost !== undefined) matchConditions.totalCost.$lte = maxCost;
            }

            // Get total count
            const totalCount = await SalahTransaction.countDocuments(matchConditions);

            // Get transactions with pagination
            const query = SalahTransaction.find(matchConditions);
            const fieldsToSelect = 'historyId masjidId prayerType salahMeaning rakat audioDuration processedAudioDuration totalCost createdAt';
            query.select(fieldsToSelect);
            query.sort({ createdAt: -1 });
            query.skip((page - 1) * limit);
            query.limit(limit);

            const transactions = await query.exec();

            return {
                transactions,
                totalCount
            };
        } catch (error) {
            throw error;
        }
    }

    // Search salah transactions by transcript content
    async searchSalahTransactions(searchTerm: string, masjidId?: string): Promise<ISalahTransaction[]> {
        try {
            const regex = new RegExp(searchTerm, 'i');
            const matchConditions: any = {
                $or: [
                    { transcript: regex },
                    { prayerType: regex }
                ]
            };

            if (masjidId) {
                matchConditions.masjidId = masjidId;
            }

            const query = SalahTransaction.find(matchConditions);
            const fieldsToSelect = 'historyId masjidId prayerType salahMeaning rakat transcript audioDuration totalCost createdAt';
            query.select(fieldsToSelect);
            query.sort({ createdAt: -1 });

            const transactions = await query.exec();
            return transactions;
        } catch (error) {
            throw error;
        }
    }

    // Get recent transactions (last N transactions)
    async getRecentSalahTransactions(masjidId: string, limit: number = 10): Promise<ISalahTransaction[]> {
        try {
            const query = SalahTransaction.find({ masjidId });
            const fieldsToSelect = 'historyId masjidId prayerType salahMeaning rakat audioDuration totalCost createdAt';
            query.select(fieldsToSelect);
            query.sort({ createdAt: -1 });
            query.limit(limit);

            const transactions = await query.exec();
            return transactions;
        } catch (error) {
            throw error;
        }
    }

    // Get total cost for a masjid
    async getTotalCostByMasjidId(masjidId: string): Promise<number> {
        try {
            const result = await SalahTransaction.aggregate([
                { $match: { masjidId } },
                {
                    $group: {
                        _id: null,
                        totalCost: { $sum: '$totalCost' }
                    }
                }
            ]);

            return result[0]?.totalCost || 0;
        } catch (error) {
            throw error;
        }
    }
    async getAnalyticsByTimePeriod(
        masjidId: string,
        period: TimePeriod | string,
        startDate?: Date,
        endDate?: Date
    ): Promise<TimePeriodAnalytics> {
        try {
            let calculatedStartDate: Date;
            let calculatedEndDate: Date;

            // Normalize period to handle both string and enum inputs
            const normalizedPeriod = typeof period === 'string' ? period.toUpperCase() : period;

            console.log('Original period:', period);
            console.log('Normalized period:', normalizedPeriod);

            // If custom dates are provided, use them
            if (startDate && endDate) {
                calculatedStartDate = new Date(startDate);
                calculatedEndDate = new Date(endDate);
                console.log('Using custom dates:', { calculatedStartDate, calculatedEndDate });
            } else {
                // Calculate dates based on period
                const now = new Date();
                console.log('Current date:', now);

                switch (normalizedPeriod) {
                    case 'DAILY':
                    case TimePeriod.DAILY:
                        calculatedStartDate = new Date(now);
                        calculatedStartDate.setHours(0, 0, 0, 0);
                        calculatedEndDate = new Date(now);
                        calculatedEndDate.setHours(23, 59, 59, 999);
                        break;

                    case 'WEEKLY':
                    case TimePeriod.WEEKLY:
                        calculatedStartDate = new Date(now);
                        calculatedStartDate.setDate(now.getDate() - now.getDay());
                        calculatedStartDate.setHours(0, 0, 0, 0);
                        calculatedEndDate = new Date(calculatedStartDate);
                        calculatedEndDate.setDate(calculatedStartDate.getDate() + 6);
                        calculatedEndDate.setHours(23, 59, 59, 999);
                        break;

                    case 'MONTHLY':
                    case TimePeriod.MONTHLY:
                        calculatedStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
                        calculatedEndDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
                        break;

                    default:
                        throw new Error(`Invalid time period: ${period}`);
                }
                console.log('Calculated dates based on period:', { calculatedStartDate, calculatedEndDate });
            }

            

            // Determine grouping based on period
            let groupByExpression: any;

            switch (normalizedPeriod) {
                case 'DAILY':
                case TimePeriod.DAILY:
                    console.log('Setting DAILY grouping');
                    groupByExpression = {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    };
                    break;

                case 'WEEKLY':
                case TimePeriod.WEEKLY:
                    console.log('Setting WEEKLY grouping');
                    groupByExpression = {
                        year: { $year: '$createdAt' },
                        week: { $week: '$createdAt' }
                    };
                    break;

                case 'MONTHLY':
                case TimePeriod.MONTHLY:
                    console.log('Setting MONTHLY grouping');
                    groupByExpression = {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    };
                    break;

                default:
                    console.log('DEFAULT case hit! Using DAILY grouping as fallback');
                    groupByExpression = {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    };
            }

            console.log('Group expression:', JSON.stringify(groupByExpression, null, 2));

            // Get breakdown analytics with proper grouping
            const breakdownAnalytics = await SalahTransaction.aggregate([
                {
                    $match: {
                        masjidId,
                        createdAt: {
                            $gte: calculatedStartDate,
                            $lte: calculatedEndDate
                        }
                    }
                },
                {
                    $group: {
                        _id: groupByExpression,
                        totalSalah: { $sum: 1 },
                        totalWhisperCost: { $sum: '$whisperCost' },
                        totalClaudeInputCost: { $sum: '$claudeInputCost' },
                        totalClaudeOutputCost: { $sum: '$claudeOutputCost' },
                        totalCost: { $sum: '$totalCost' },
                        totalAudioDuration: { $sum: '$audioDuration' },
                        totalProcessedDuration: { $sum: '$processedAudioDuration' },
                        totalInputTokens: { $sum: '$inputTokens' },
                        totalOutputTokens: { $sum: '$outputTokens' },
                        avgCostPerSalah: { $avg: '$totalCost' }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        timePeriod: '$_id',
                        totalSalah: 1,
                        totalCost: 1,
                        totalAudioDuration: 1,
                        avgCostPerSalah: 1,
                        // Dynamic date formatting based on what fields exist
                        date: {
                            $cond: {
                                if: { $ne: ['$_id.day', null] }, // Daily
                                then: {
                                    $dateFromParts: {
                                        year: '$_id.year',
                                        month: '$_id.month',
                                        day: '$_id.day'
                                    }
                                },
                                else: {
                                    $cond: {
                                        if: { $ne: ['$_id.week', null] }, // Weekly
                                        then: {
                                            $dateFromParts: {
                                                year: '$_id.year',
                                                month: 1,
                                                day: 1
                                            }
                                        },
                                        else: { // Monthly
                                            $dateFromParts: {
                                                year: '$_id.year',
                                                month: '$_id.month',
                                                day: 1
                                            }
                                        }
                                    }
                                }
                            }
                        },
                        displayDate: {
                            $cond: {
                                if: { $ne: ['$_id.day', null] }, // Daily format
                                then: {
                                    $dateToString: {
                                        format: '%Y-%m-%d',
                                        date: {
                                            $dateFromParts: {
                                                year: '$_id.year',
                                                month: '$_id.month',
                                                day: '$_id.day'
                                            }
                                        }
                                    }
                                },
                                else: {
                                    $cond: {
                                        if: { $ne: ['$_id.week', null] }, // Weekly format
                                        then: {
                                            $concat: [
                                                { $toString: '$_id.year' },
                                                '-W',
                                                {
                                                    $cond: {
                                                        if: { $lt: ['$_id.week', 10] },
                                                        then: { $concat: ['0', { $toString: '$_id.week' }] },
                                                        else: { $toString: '$_id.week' }
                                                    }
                                                }
                                            ]
                                        },
                                        else: { // Monthly format
                                            $dateToString: {
                                                format: '%Y-%m',
                                                date: {
                                                    $dateFromParts: {
                                                        year: '$_id.year',
                                                        month: '$_id.month',
                                                        day: 1
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                {
                    $sort: {
                        'timePeriod.year': 1,
                        'timePeriod.month': 1,
                        'timePeriod.day': 1,
                        'timePeriod.week': 1
                    }
                }
            ]);

            console.log('Breakdown Analytics Result:', JSON.stringify(breakdownAnalytics, null, 2));

            // Get total aggregated analytics
            const totalAnalytics = await SalahTransaction.aggregate([
                {
                    $match: {
                        masjidId,
                        createdAt: {
                            $gte: calculatedStartDate,
                            $lte: calculatedEndDate
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalSalah: { $sum: 1 },
                        totalCost: { $sum: '$totalCost' },
                        totalAudioDuration: { $sum: '$audioDuration' },
                        avgCostPerTransaction: { $avg: '$totalCost' }
                    }
                }
            ]);

            console.log('Total Analytics Result:', totalAnalytics);

            const analyticsData = totalAnalytics[0] || {
                totalTransactions: 0,
                totalWhisperCost: 0,
                totalClaudeInputCost: 0,
                totalClaudeOutputCost: 0,
                totalCost: 0,
                totalAudioDuration: 0,
                totalProcessedDuration: 0,
                totalInputTokens: 0,
                totalOutputTokens: 0,
                avgCostPerTransaction: 0
            };

            return {
                period: normalizedPeriod as TimePeriod,
                startDate: calculatedStartDate,
                endDate: calculatedEndDate,
                ...analyticsData,
                breakdown: breakdownAnalytics
            };

        } catch (error) {
            console.error('Analytics Error:', error);
            throw error;
        }
    }
}

export default new SalahTransactionService();