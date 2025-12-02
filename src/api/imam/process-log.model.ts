import mongoose, { Schema, Document } from 'mongoose';

export interface ILogStage {
    name: string;
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'SKIPPED';
    duration?: number; // in milliseconds
    details?: string;
    error?: any;
}

export interface IProcessLog extends Document {
    masjidId: string;
    prayerType: string;
    audioPath: string;
    salahHistoryId?: mongoose.Types.ObjectId;
    startTime: Date;
    endTime?: Date;
    totalDuration?: number; // in milliseconds
    status: 'PENDING' | 'SUCCESS_PROCESSED' | 'SUCCESS_CACHED' | 'ERROR_VALIDATION' | 'ERROR_LIMIT_REACHED' | 'ERROR_PROCESSING';
    stages: ILogStage[];
    errorMessage?: string;
    errorStack?: string;
}

const LogStageSchema: Schema = new Schema({
    name: { type: String, required: true },
    status: { type: String, required: true, enum: ['PENDING', 'COMPLETED', 'FAILED', 'SKIPPED'] },
    duration: { type: Number },
    details: { type: String },
    error: { type: Schema.Types.Mixed },
}, { _id: false });

const ProcessLogSchema: Schema = new Schema({
    masjidId: { type: String, required: true, index: true },
    prayerType: { type: String, required: true },
    audioPath: { type: String, required: true },
    salahHistoryId: { type: Schema.Types.ObjectId, ref: 'SalahHistory' },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    totalDuration: { type: Number },
    status: { type: String, required: true },
    stages: [LogStageSchema],
    errorMessage: { type: String },
    errorStack: { type: String },
}, { timestamps: true });

export default mongoose.model<IProcessLog>('ProcessLog', ProcessLogSchema);