import { SalahHistory } from './salah-history.model';
import { ISalahHistory } from './salah-history.interface';
import { FilterQuery, UpdateQuery, Document } from 'mongoose';
import { log } from 'console';
import { Types } from 'mongoose';
import { masjidService } from '../masjid/masjid.service';
// Type for Mongoose document with ISalahHistory
type SalahHistoryDocument = Document & ISalahHistory;

class SalahHistoryService {

    // Create a new salah history record
    async createSalahHistory(data: Partial<ISalahHistory>): Promise<SalahHistoryDocument> {
        try {

            // // Validate that the prayer type has not already been recorded for the current day
            // const existingRecord = await SalahHistory.findOne({
            //     prayerType: data.prayerType,
            //     createdAt: {
            //         $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            //         $lt: new Date(new Date().setHours(23, 59, 59, 999))
            //     }
            // });

            // if (existingRecord && data.prayerType !== 'TEST') {
            //     throw new Error(`${data.prayerType} has already been recorded for today`);
            // }

            const salahHistory = new SalahHistory(data);
            return await salahHistory.save() as SalahHistoryDocument;
        } catch (error) {
            throw new Error(`Error creating salah history: ${error}`);
        }
    }

    // Add this method to your SalahHistoryService class

    // Add this method to your SalahHistoryService class

    // Add this method to your SalahHistoryService class

async findByPrayerTypeAndAudioPath(prayerType: string, filePath: string) {
  try {
    // Extract masjidId and filename from the path
    // Example: uploads/4804375/2025-11-22/prayer_TEST_a475a271-e5db-40a3-8210-5657a6588497.m4a
    
    const pathParts = filePath.includes('/') ? filePath.split('/') : filePath.split('\\');
    
    if (pathParts.length >= 4) {
      const masjidId = pathParts[1]; // 4804375
      const fileName = pathParts[3]; // prayer_TEST_a475a271-e5db-40a3-8210-5657a6588497.m4a
      
      // Escape special regex characters in filename
      const escapedFileName = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
      // Create regex pattern: uploads/masjidId/any-date/exact-filename
      // This will match the file regardless of which date folder it's in
      const regexPattern = `^uploads/${masjidId}/\\d{4}-\\d{2}-\\d{2}/${escapedFileName}$`;
      
      console.log('Searching with pattern:', regexPattern);
      
      // Find record matching masjidId and filename (any date)
      const existingRecord = await SalahHistory.findOne({
        prayerType: prayerType,
        audioPath: { $regex: regexPattern, $options: 'i' }
      })
      .sort({ createdAt: -1 })
      .exec();
      
      return existingRecord;
    }
    
    // Fallback to exact match if path format is unexpected
    const existingRecord = await SalahHistory.findOne({
      prayerType: prayerType,
      audioPath: filePath
    })
    .sort({ createdAt: -1 })
    .exec();
    
    return existingRecord;
    
  } catch (error) {
    console.log("Error finding existing salah history:", error);
    return null;
  }
}
    // Get all salah history records
    async getAllSalahHistory(): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find().sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error fetching salah history: ${error}`);
        }
    }

    // Get salah history by ID
    async getSalahHistoryById(id: string): Promise<SalahHistoryDocument | null> {
        try {
            const salahHistory = await SalahHistory.findById(id) as SalahHistoryDocument | null;

            if (!salahHistory) {
                return null;
            }

            const masjid = await masjidService.getMasjidByMasjidId(salahHistory.masjidId);
            const languageCode = masjid?.localLanguage || 'en';

            // For English, remove localizations and return
            if (languageCode === 'en') {
                delete salahHistory.localizations;
                return salahHistory;
            }

            // For other languages, find and apply matching localization
            const matchedLocalization = salahHistory.localizations?.find(
                loc => loc.languageCode === languageCode
            );

            if (matchedLocalization?.salahMeaning) {
                delete salahHistory.localizations;
                salahHistory.salahMeaning = matchedLocalization.salahMeaning;
            }

            return salahHistory;
        } catch (error) {
            throw new Error(`Error fetching salah history by ID: ${error}`);
        }
    }

    // Get salah history by masjid ID
    async getSalahHistoryByMasjidId(masjidId: string): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find({ masjidId }).sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error fetching salah history by masjid ID: ${error}`);
        }
    }

    // Get salah history by imam ID
    async getSalahHistoryByImamId(imamId: string): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find({ imamId }).sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error fetching salah history by imam ID: ${error}`);
        }
    }

    // Get salah history by prayer type
    async getSalahHistoryByPrayerType(prayerType: string): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find({ prayerType }).sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error fetching salah history by prayer type: ${error}`);
        }
    }

    // Get salah history by masjid ID and prayer type
    async getSalahHistoryByMasjidAndPrayer(masjidId: string, prayerType: string): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find({ masjidId, prayerType }).sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error fetching salah history by masjid and prayer type: ${error}`);
        }
    }

    // Get salah history by imam ID and prayer type
    async getSalahHistoryByImamAndPrayer(imamId: string, prayerType: string): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find({ imamId, prayerType }).sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error fetching salah history by imam and prayer type: ${error}`);
        }
    }

    // Get salah history with pagination
    async getSalahHistoryWithPagination(page: number = 1, limit: number = 10): Promise<{
        data: SalahHistoryDocument[];
        totalCount: number;
        totalPages: number;
        currentPage: number;
    }> {
        try {
            const skip = (page - 1) * limit;
            const data = await SalahHistory.find()
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit) as SalahHistoryDocument[];

            const totalCount = await SalahHistory.countDocuments();
            const totalPages = Math.ceil(totalCount / limit);

            return {
                data,
                totalCount,
                totalPages,
                currentPage: page
            };
        } catch (error) {
            throw new Error(`Error fetching paginated salah history: ${error}`);
        }
    }

    // Get salah history by date range
    async getSalahHistoryByDateRange(startDate: Date, endDate: Date): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find({
                createdAt: {
                    $gte: startDate,
                    $lte: endDate
                }
            }).sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error fetching salah history by date range: ${error}`);
        }
    }

    // Update salah history by ID
    async updateSalahHistoryById(id: string, updateData: UpdateQuery<ISalahHistory>): Promise<SalahHistoryDocument | null> {
        try {
            return await SalahHistory.findByIdAndUpdate(id, updateData, { new: true }) as SalahHistoryDocument | null;
        } catch (error) {
            throw new Error(`Error updating salah history: ${error}`);
        }
    }

    // Delete salah history by ID
    async deleteSalahHistoryById(id: string): Promise<SalahHistoryDocument | null> {
        try {
            return await SalahHistory.findByIdAndDelete(id) as SalahHistoryDocument | null;
        } catch (error) {
            throw new Error(`Error deleting salah history: ${error}`);
        }
    }

    // Delete all salah history by masjid ID
    async deleteSalahHistoryByMasjidId(masjidId: string): Promise<{ deletedCount: number }> {
        try {
            const result = await SalahHistory.deleteMany({ masjidId });
            return { deletedCount: result.deletedCount || 0 };
        } catch (error) {
            throw new Error(`Error deleting salah history by masjid ID: ${error}`);
        }
    }

    // Delete all salah history by imam ID
    async deleteSalahHistoryByImamId(imamId: string): Promise<{ deletedCount: number }> {
        try {
            const result = await SalahHistory.deleteMany({ imamId });
            return { deletedCount: result.deletedCount || 0 };
        } catch (error) {
            throw new Error(`Error deleting salah history by imam ID: ${error}`);
        }
    }


    async getSalahHistoryWithFilters(filters: {
        masjidId?: string;
        imamId?: string;
        salahId?: string;
        prayerType?: string;
        date?: Date;
        page?: number;
        limit?: number;
        sortBy?: 'createdAt' | 'updatedAt';
        sortOrder?: 'asc' | 'desc';
        languageCode?: string;
    }): Promise<{
        data: SalahHistoryDocument[];
        isSurahFatihaEnabled: boolean;
    }> {
        try {
            const {
                masjidId,
                imamId,
                salahId,
                prayerType,
                date,
                page = 1,
                limit = 10,
                sortBy = 'createdAt',
                sortOrder = 'desc',
                languageCode = 'en'
            } = filters;

            // Build dynamic match object for aggregation
            const matchQuery: any = {};

            // Add filters only if they exist
            if (masjidId) {
                matchQuery.masjidId = masjidId;
            }

            if (imamId) {
                matchQuery.imamId = imamId;
            }

            if (prayerType) {
                matchQuery.prayerType = prayerType;
            }

            if (salahId) {
                if (!Types.ObjectId.isValid(salahId)) {
                    throw new Error(`Invalid salahId format: ${salahId}`);
                }
                matchQuery._id = new Types.ObjectId(salahId);
            }

            // Handle exact date filter
            if (date) {
                const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
                matchQuery.createdAt = { $gte: startOfDay, $lt: endOfDay };
            }

            // Add validation for rakats with non-empty ayat arrays
            matchQuery['rakat.ayat'] = { $exists: true, $not: { $size: 0 } };

            // Calculate pagination
            const skip = (page - 1) * limit;

            // Build sort object for final sorting
            const sortObj: any = {};
            sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

            // Aggregation pipeline to get latest record for each prayerType
            const pipeline = [
                // Match documents based on filters
                { $match: matchQuery },

                // Sort by createdAt descending to get latest first
                { $sort: { createdAt: -1 } },

                // Skip grouping when filtering by specific salahId
                ...(salahId ? [] : [
                    // Group by prayerType and get the first (latest) document for each
                    {
                        $group: {
                            _id: '$prayerType',
                            latestRecord: { $first: '$$ROOT' }
                        }
                    },

                    // Replace root with the latest record
                    { $replaceRoot: { newRoot: '$latestRecord' } }
                ]),

                // Apply final sorting based on sortBy parameter
                { $sort: sortObj },

                // Apply pagination
                { $skip: skip },
                { $limit: limit }
            ];

            // Execute aggregation
            let data = await SalahHistory.aggregate(pipeline) as SalahHistoryDocument[];

            let isSurahFatihaEnabled;
            // Fetch masjid name if we have data and masjidId
            if (data.length > 0 && masjidId) {
                const masjid = await masjidService.getMasjidByMasjidId(masjidId);
                isSurahFatihaEnabled = masjid?.isSurahFatihaEnabled;
                const masjidName = masjid?.masjidName || 'Unknown Masjid';

                // Apply localization to each item using languageCode from token
                data = data.map((item: any) => {
                    item.masjidName = masjidName;

                    // For English, remove localizations
                    if (languageCode === 'en') {
                        delete item.localizations;
                        return item;
                    }

                    // For other languages, find and apply matching localization
                    const matchedLocalization = item.localizations?.find(
                        (loc: any) => loc.languageCode === languageCode
                    );

                    if (matchedLocalization?.salahMeaning) {
                        item.salahMeaning = matchedLocalization.salahMeaning;
                    }

                    delete item.localizations;
                    return item;
                });
            }

            return {
                isSurahFatihaEnabled: isSurahFatihaEnabled ?? false,
                data
            };
        } catch (error) {
            throw new Error(`Error fetching salah history with filters: ${error}`);
        }
    }
    // Search salah history with custom filter
    async searchSalahHistory(filter: FilterQuery<ISalahHistory>): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.find(filter).sort({ createdAt: -1 }) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error searching salah history: ${error}`);
        }
    }

    // Get salah history count by masjid ID
    async getSalahHistoryCountByMasjidId(masjidId: string): Promise<number> {
        try {
            return await SalahHistory.countDocuments({ masjidId });
        } catch (error) {
            throw new Error(`Error getting salah history count by masjid ID: ${error}`);
        }
    }

    // Get salah history count by imam ID
    async getSalahHistoryCountByImamId(imamId: string): Promise<number> {
        try {
            return await SalahHistory.countDocuments({ imamId });
        } catch (error) {
            throw new Error(`Error getting salah history count by imam ID: ${error}`);
        }
    }

    // Get salah history count by prayer type
    async getSalahHistoryCountByPrayerType(prayerType: string): Promise<number> {
        try {
            return await SalahHistory.countDocuments({ prayerType });
        } catch (error) {
            throw new Error(`Error getting salah history count by prayer type: ${error}`);
        }
    }

    // Get latest salah history by masjid ID
    async getLatestSalahHistoryByMasjidId(masjidId: string): Promise<SalahHistoryDocument | null> {
        try {
            return await SalahHistory.findOne({ masjidId }).sort({ createdAt: -1 }) as SalahHistoryDocument | null;
        } catch (error) {
            throw new Error(`Error getting latest salah history by masjid ID: ${error}`);
        }
    }

    // Get latest salah history by imam ID
    async getLatestSalahHistoryByImamId(imamId: string): Promise<SalahHistoryDocument | null> {
        try {
            return await SalahHistory.findOne({ imamId }).sort({ createdAt: -1 }) as SalahHistoryDocument | null;
        } catch (error) {
            throw new Error(`Error getting latest salah history by imam ID: ${error}`);
        }
    }

    // Bulk create salah history records
    async bulkCreateSalahHistory(data: Partial<ISalahHistory>[]): Promise<SalahHistoryDocument[]> {
        try {
            return await SalahHistory.insertMany(data) as SalahHistoryDocument[];
        } catch (error) {
            throw new Error(`Error bulk creating salah history: ${error}`);
        }
    }
    async updateReview(id: string, data: {
        isRight: boolean
        reason?: string
        remark?: string
    }): Promise<SalahHistoryDocument | null> {
        try {
            return await SalahHistory.findByIdAndUpdate(id, data, { new: true }) as SalahHistoryDocument | null;
        } catch (error) {
            throw new Error(`Error updating salah history: ${error}`);
        }
    }
}

export default new SalahHistoryService();