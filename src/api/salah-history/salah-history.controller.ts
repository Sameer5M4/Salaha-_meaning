import { Request, Response } from 'express';
import SalahHistoryService from './salah-history.service';
import response from '../../common/utils/response';

class SalahHistoryController {
    // Create a new salah history record
    async createSalahHistory(req: Request, res: Response) {
        try {
            const salahHistory = await SalahHistoryService.createSalahHistory(req.body);
            return res.status(201).json(
                response('Salah history created successfully', true, 201, 1, salahHistory)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get all salah history records
    async getAllSalahHistory(req: Request, res: Response) {
        try {
            const salahHistories = await SalahHistoryService.getAllSalahHistory();
            return res.status(200).json(
                response('Salah histories fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history by ID
    async getSalahHistoryById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json(
                    response('Salah history ID is required', false, 400, 0, null)
                );
            }
            const salahHistory = await SalahHistoryService.getSalahHistoryById(id);
            if (!salahHistory) {
                return res.status(404).json(
                    response('Salah history not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Salah history fetched successfully', true, 200, 1, salahHistory)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history by masjid ID
    async getSalahHistoryByMasjidId(req: Request, res: Response) {
        try {
            const salahHistories = await SalahHistoryService.getSalahHistoryByMasjidId(req.params.masjidId);
            return res.status(200).json(
                response('Salah histories fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history by imam ID
    async getSalahHistoryByImamId(req: Request, res: Response) {
        try {
            const salahHistories = await SalahHistoryService.getSalahHistoryByImamId(req.params.imamId);
            return res.status(200).json(
                response('Salah histories fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history by prayer type
    async getSalahHistoryByPrayerType(req: Request, res: Response) {
        try {
            const salahHistories = await SalahHistoryService.getSalahHistoryByPrayerType(req.params.prayerType);
            return res.status(200).json(
                response('Salah histories fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history by masjid ID and prayer type
    async getSalahHistoryByMasjidAndPrayer(req: Request, res: Response) {
        try {
            const { masjidId, prayerType } = req.params;
            const salahHistories = await SalahHistoryService.getSalahHistoryByMasjidAndPrayer(masjidId, prayerType);
            return res.status(200).json(
                response('Salah histories fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history by imam ID and prayer type
    async getSalahHistoryByImamAndPrayer(req: Request, res: Response) {
        try {
            const { imamId, prayerType } = req.params;
            const salahHistories = await SalahHistoryService.getSalahHistoryByImamAndPrayer(imamId, prayerType);
            return res.status(200).json(
                response('Salah histories fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history with pagination
    async getSalahHistoryWithPagination(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;

            const result = await SalahHistoryService.getSalahHistoryWithPagination(page, limit);
            return res.status(200).json(
                response('Paginated salah histories fetched successfully', true, 200, 1, result)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history by date range
    async getSalahHistoryByDateRange(req: Request, res: Response) {
        try {
            const { startDate, endDate } = req.query;

            if (!startDate || !endDate) {
                return res.status(400).json(
                    response('Start date and end date are required', false, 400, 0, null)
                );
            }

            const start = new Date(startDate as string);
            const end = new Date(endDate as string);

            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                return res.status(400).json(
                    response('Invalid date format', false, 400, 0, null)
                );
            }

            const salahHistories = await SalahHistoryService.getSalahHistoryByDateRange(start, end);
            return res.status(200).json(
                response('Salah histories fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Update salah history by ID
    async updateSalahHistoryById(req: Request, res: Response) {
        try {
            const salahHistory = await SalahHistoryService.updateSalahHistoryById(req.params.id, req.body);
            if (!salahHistory) {
                return res.status(404).json(
                    response('Salah history not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Salah history updated successfully', true, 200, 1, salahHistory)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Delete salah history by ID
    async deleteSalahHistoryById(req: Request, res: Response) {
        try {
            const salahHistory = await SalahHistoryService.deleteSalahHistoryById(req.params.id);
            if (!salahHistory) {
                return res.status(404).json(
                    response('Salah history not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Salah history deleted successfully', true, 200, 1, null)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Delete all salah history by masjid ID
    async deleteSalahHistoryByMasjidId(req: Request, res: Response) {
        try {
            const result = await SalahHistoryService.deleteSalahHistoryByMasjidId(req.params.masjidId);
            return res.status(200).json(
                response(`${result.deletedCount} salah history records deleted successfully`, true, 200, 1, result)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Delete all salah history by imam ID
    async deleteSalahHistoryByImamId(req: Request, res: Response) {
        try {
            const result = await SalahHistoryService.deleteSalahHistoryByImamId(req.params.imamId);
            return res.status(200).json(
                response(`${result.deletedCount} salah history records deleted successfully`, true, 200, 1, result)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history with filters
    async getSalahHistoryWithFilters(req: Request, res: Response) {
        try {
            const filters: any = {};

            // Extract query parameters
            const {
                masjidId,
                imamId,
                prayerType,
                date,
                page,
                limit,
                sortBy,
                sortOrder,
                salahId,
                languageCode
            } = req.body;

            if (!salahId && !date) {
                return res.status(400).json(
                    response('Date is required', false, 400, 0, null)
                );
            }
            // Build filters object
            if (masjidId) filters.masjidId = masjidId as string;
            if (imamId) filters.imamId = imamId as string;
            if (prayerType) filters.prayerType = prayerType as string;
            if (date) filters.date = new Date(date as string);
            if (page) filters.page = parseInt(page as string);
            if (limit) filters.limit = parseInt(limit as string);
            if (sortBy) filters.sortBy = sortBy as string;
            if (sortOrder) filters.sortOrder = sortOrder as string;
            if (salahId) filters.salahId = salahId as string;
            if (languageCode) filters.languageCode = languageCode as string;

            const result = await SalahHistoryService.getSalahHistoryWithFilters(filters);
            return res.status(200).json(
                response('Filtered salah histories fetched successfully', true, 200, 1, result)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Search salah history with custom filter
    async searchSalahHistory(req: Request, res: Response) {
        try {
            const filter = req.body.filter || {};
            const salahHistories = await SalahHistoryService.searchSalahHistory(filter);
            return res.status(200).json(
                response('Search results fetched successfully', true, 200, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history count by masjid ID
    async getSalahHistoryCountByMasjidId(req: Request, res: Response) {
        try {
            const count = await SalahHistoryService.getSalahHistoryCountByMasjidId(req.params.masjidId);
            return res.status(200).json(
                response('Count fetched successfully', true, 200, 1, { count })
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history count by imam ID
    async getSalahHistoryCountByImamId(req: Request, res: Response) {
        try {
            const count = await SalahHistoryService.getSalahHistoryCountByImamId(req.params.imamId);
            return res.status(200).json(
                response('Count fetched successfully', true, 200, 1, { count })
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get salah history count by prayer type
    async getSalahHistoryCountByPrayerType(req: Request, res: Response) {
        try {
            const count = await SalahHistoryService.getSalahHistoryCountByPrayerType(req.params.prayerType);
            return res.status(200).json(
                response('Count fetched successfully', true, 200, 1, { count })
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get latest salah history by masjid ID
    async getLatestSalahHistoryByMasjidId(req: Request, res: Response) {
        try {
            const salahHistory = await SalahHistoryService.getLatestSalahHistoryByMasjidId(req.params.masjidId);
            if (!salahHistory) {
                return res.status(404).json(
                    response('No salah history found for this masjid', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Latest salah history fetched successfully', true, 200, 1, salahHistory)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Get latest salah history by imam ID
    async getLatestSalahHistoryByImamId(req: Request, res: Response) {
        try {
            const salahHistory = await SalahHistoryService.getLatestSalahHistoryByImamId(req.params.imamId);
            if (!salahHistory) {
                return res.status(404).json(
                    response('No salah history found for this imam', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Latest salah history fetched successfully', true, 200, 1, salahHistory)
            );
        } catch (error: any) {
            throw error;
        }
    }

    // Bulk create salah history records
    async bulkCreateSalahHistory(req: Request, res: Response) {
        try {
            const { data } = req.body;

            if (!data || !Array.isArray(data) || data.length === 0) {
                return res.status(400).json(
                    response('Data array is required and must not be empty', false, 400, 0, null)
                );
            }

            const salahHistories = await SalahHistoryService.bulkCreateSalahHistory(data);
            return res.status(201).json(
                response(`${salahHistories.length} salah history records created successfully`, true, 201, 1, salahHistories)
            );
        } catch (error: any) {
            throw error;
        }
    }
    async updateReview(req: Request, res: Response) {
        try {

            const { isRight, prayerId, reason, remark } = req.body;
            const updatedSalahHistory = await SalahHistoryService.updateReview(prayerId, { isRight, reason, remark });
            if (!updatedSalahHistory) {
                return res.status(404).json(
                    response('Salah history not found', false, 404, 0, null)
                );
            }
            return res.status(200).json(
                response('Salah history updated successfully', true, 200, 1, updatedSalahHistory)
            );
        } catch (error: any) {
            throw error;
        }
    }
}

export default new SalahHistoryController();