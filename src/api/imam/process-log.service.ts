import ProcessLog, { IProcessLog } from './process-log.model';

class ProcessLogService {
    async createLog(logData: Partial<IProcessLog>): Promise<IProcessLog> {
        const log = new ProcessLog(logData);
        return await log.save();
    }

    async updateLog(id: string, logData: Partial<IProcessLog>): Promise<IProcessLog | null> {
        return await ProcessLog.findByIdAndUpdate(id, logData, { new: true });
    }
}

export default new ProcessLogService();
