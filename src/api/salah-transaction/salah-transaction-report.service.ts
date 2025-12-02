import { SalahTransaction } from './salah-transaction.model';
import { ISalahTransaction } from './salah-transaction.interface';
import { IMasjid } from "../masjid/masjid.interface";
import { Masjid } from "../masjid/masjid.model";

export interface TransactionFilters {
  masjidId?: string;
  startDate?: Date;
  endDate?: Date;
  prayerType?: string;
}

export interface TransactionSummary {
  totalTransactions: number;
  totalCost: number;
  totalAudioDuration: number;
  totalProcessedDuration: number;
  avgCostPerTransaction: number;
  prayerTypeBreakdown: {
    [key: string]: {
      count: number;
      totalCost: number;
    };
  };
}

export interface TransactionResponse {
  data: ISalahTransaction[];
  summary: TransactionSummary;
  period: string;
  filters: TransactionFilters;
}

class SalahTransactionService {

  /**
   * Get transactions for today
   */
  async getTodayTransactions(masjidId?: string, prayerType?: string): Promise<TransactionResponse> {
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    return this.getTransactionsByDateRange({
      masjidId,
      prayerType,
      startDate,
      endDate
    }, 'today');
  }

  /**
   * Get transactions for current week
   */
  async getWeeklyTransactions(masjidId?: string, prayerType?: string): Promise<TransactionResponse> {
    const startDate = new Date();
    const dayOfWeek = startDate.getDay();
    const diff = startDate.getDate() - dayOfWeek;

    startDate.setDate(diff);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);

    return this.getTransactionsByDateRange({
      masjidId,
      prayerType,
      startDate,

      endDate
    }, 'weekly');
  }

  /**
   * Get transactions for current month
   */
  async getMonthlyTransactions(masjidId?: string, prayerType?: string, month?: number, year?: number): Promise<TransactionResponse> {
    const now = new Date();
    const targetMonth = month !== undefined ? month : now.getMonth();
    const targetYear = year !== undefined ? year : now.getFullYear();

    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

    return this.getTransactionsByDateRange({
      masjidId,
      startDate,
      endDate
    }, 'monthly');
  }

  /**
   * Get transactions for current year
   */
  async getYearlyTransactions(masjidId?: string, prayerType?: string, year?: number): Promise<TransactionResponse> {
    const targetYear = year !== undefined ? year : new Date().getFullYear();

    const startDate = new Date(targetYear, 0, 1);
    const endDate = new Date(targetYear, 11, 31, 23, 59, 59, 999);

    return this.getTransactionsByDateRange({
      masjidId,
      startDate,
      prayerType,
      endDate
    }, 'yearly');
  }

  /**
   * Get transactions by custom date range
   */
  async getTransactionsByDateRange(filters: TransactionFilters, period: string = 'custom'): Promise<TransactionResponse> {
    const query: any = {};

    // Add masjid filter
    if (filters.masjidId) {
      query.masjidId = filters.masjidId;
    }

    // Add prayer type filter
    if (filters.prayerType) {
      query.prayerType = filters.prayerType;
    }

    // Add date range filter
    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.createdAt.$lte = filters.endDate;
      }
    }

    try {

      const transactions = await SalahTransaction.find(query, { historyId: 0, rakat: 0, processedAudioDuration: 0, whisperCost: 0, inputTokens: 0, claudeInputCost: 0, outputTokens: 0, claudeOutputCost: 0 })
        .sort({ createdAt: -1 })
        .lean();

      // Fetch masjid details for each transaction
      const masjidIds = [...new Set(transactions.map(t => t.masjidId))];
      const masjidMap: { [key: string]: { masjidName: string; masjidAddress: string } } = {};
      if (masjidIds.length > 0) {
        const masjids = await Masjid.find({ masjidId: { $in: masjidIds } }).lean();
        masjids.forEach((m: IMasjid) => {
          masjidMap[m.masjidId] = {
            masjidName: m.masjidName,
            masjidAddress: m.masjidAddress
          };
        });
      }

      // Attach masjidName and masjidAddress to each transaction
      const transactionsWithMasjid = transactions.map(t => ({
        ...t,
        masjidName: masjidMap[t.masjidId]?.masjidName || null,
        masjidAddress: masjidMap[t.masjidId]?.masjidAddress || null
      }));

      const summary = this.calculateSummary(transactions);

      return {
        data: transactionsWithMasjid,
        summary,
        period,
        filters
      };
    } catch (error: any) {
      throw new Error(`Failed to fetch transactions: ${error.message}`);
    }
  }

  /**
   * Get transactions with pagination
   */
  async getTransactionsWithPagination(
    filters: TransactionFilters,
    page: number = 1,
    limit: number = 10,
    period: string = 'custom'
  ): Promise<TransactionResponse & { pagination: { currentPage: number; totalPages: number; hasNext: boolean; hasPrev: boolean } }> {
    const query: any = {};

    // Build query similar to getTransactionsByDateRange
    if (filters.masjidId) {
      query.masjidId = filters.masjidId;
    }
    if (filters.prayerType) {
      query.prayerType = filters.prayerType;
    }
    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) query.createdAt.$gte = filters.startDate;
      if (filters.endDate) query.createdAt.$lte = filters.endDate;
    }

    try {
      const skip = (page - 1) * limit;
      const totalCount = await SalahTransaction.countDocuments(query);
      const totalPages = Math.ceil(totalCount / limit);

      const transactions = await SalahTransaction.find(query, { historyId: 0, rakat: 0,  processedAudioDuration: 0, whisperCost: 0, inputTokens: 0, claudeInputCost: 0, outputTokens: 0, claudeOutputCost: 0 })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Fetch masjid details for each transaction
      const masjidIds = [...new Set(transactions.map(t => t.masjidId))];
      const masjidMap: { [key: string]: { masjidName: string; masjidAddress: string } } = {};
      if (masjidIds.length > 0) {
        const masjids = await Masjid.find({ masjidId: { $in: masjidIds } }).lean();
        masjids.forEach((m: IMasjid) => {
          masjidMap[m.masjidId] = {
            masjidName: m.masjidName,
            masjidAddress: m.masjidAddress
          };
        });
      }

      // Attach masjidName and masjidAddress to each transaction
      const transactionsWithMasjid = transactions.map(t => ({
        ...t,
        masjidName: masjidMap[t.masjidId]?.masjidName || null,
        masjidAddress: masjidMap[t.masjidId]?.masjidAddress || null
      }));

      const summary = this.calculateSummary(transactions);

      return {
        data: transactionsWithMasjid,
        summary,
        period,
        filters,
        pagination: {
          currentPage: page,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      };
    } catch (error: any) {
      throw new Error(`Failed to fetch transactions: ${error.message}`);
    }
  }

  /**
   * Get aggregated data by masjid
   */
  async getMasjidWiseAggregation(filters: Omit<TransactionFilters, 'masjidId'>): Promise<any[]> {
    const matchStage: any = {};

    if (filters.prayerType) {
      matchStage.prayerType = filters.prayerType;
    }

    if (filters.startDate || filters.endDate) {
      matchStage.createdAt = {};
      if (filters.startDate) matchStage.createdAt.$gte = filters.startDate;
      if (filters.endDate) matchStage.createdAt.$lte = filters.endDate;
    }

    try {
      const aggregation = await SalahTransaction.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$masjidId',
            totalTransactions: { $sum: 1 },
            totalCost: { $sum: '$totalCost' },
            totalAudioDuration: { $sum: '$audioDuration' },
            totalProcessedDuration: { $sum: '$processedAudioDuration' },
            avgCostPerTransaction: { $avg: '$totalCost' },
            prayerTypes: {
              $push: '$prayerType'
            }
          }
        },
        {
          $addFields: {
            masjidId: '$_id',
            prayerTypeBreakdown: {
              $reduce: {
                input: '$prayerTypes',
                initialValue: {},
                in: {
                  $mergeObjects: [
                    '$$value',
                    {
                      $cond: [
                        { $ne: [{ $type: { $getField: { field: '$$this', input: '$$value' } } }, 'missing'] },
                        {
                          $setField: {
                            field: '$$this',
                            input: '$$value',
                            value: { $add: [{ $getField: { field: '$$this', input: '$$value' } }, 1] }
                          }
                        },
                        { $setField: { field: '$$this', input: '$$value', value: 1 } }
                      ]
                    }
                  ]
                }
              }
            }
          }
        },
        { $sort: { totalCost: -1 } }
      ]);

      return aggregation;
    } catch (error: any) {
      throw new Error(`Failed to get masjid-wise aggregation: ${error.message}`);
    }
  }

  /**
   * Calculate summary statistics
   */
  private calculateSummary(transactions: ISalahTransaction[]): TransactionSummary {
    const totalTransactions = transactions.length;
    const totalCost = transactions.reduce((sum, t) => sum + t.totalCost, 0);
    const totalAudioDuration = transactions.reduce((sum, t) => sum + t.audioDuration, 0);
    const totalProcessedDuration = transactions.reduce((sum, t) => sum + t.processedAudioDuration, 0);
    const avgCostPerTransaction = totalTransactions > 0 ? totalCost / totalTransactions : 0;

    // Prayer type breakdown
    const prayerTypeBreakdown: { [key: string]: { count: number; totalCost: number } } = {};

    transactions.forEach(transaction => {
      const prayerType = transaction.prayerType;
      if (!prayerTypeBreakdown[prayerType]) {
        prayerTypeBreakdown[prayerType] = { count: 0, totalCost: 0 };
      }
      prayerTypeBreakdown[prayerType].count++;
      prayerTypeBreakdown[prayerType].totalCost += transaction.totalCost;
    });

    return {
      totalTransactions,
      totalCost: Math.round(totalCost * 100) / 100, // Round to 2 decimal places
      totalAudioDuration,
      totalProcessedDuration,
      avgCostPerTransaction: Math.round(avgCostPerTransaction * 100) / 100,
      prayerTypeBreakdown
    };
  }

  /**
   * Get all masjid IDs for dropdown/filter purposes
   */
  async getAllMasjidIds(): Promise<string[]> {
    try {
      const masjidIds = await SalahTransaction.distinct('masjidId');
      return masjidIds;
    } catch (error: any) {
      throw new Error(`Failed to fetch masjid IDs: ${error.message}`);
    }
  }

  /**
   * Get all prayer types for dropdown/filter purposes
   */
  async getAllPrayerTypes(): Promise<string[]> {
    try {
      const prayerTypes = await SalahTransaction.distinct('prayerType');
      return prayerTypes;
    } catch (error: any) {
      throw new Error(`Failed to fetch prayer types: ${error.message}`);
    }
  }
}

export default new SalahTransactionService();