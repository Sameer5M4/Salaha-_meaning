import { Schema, model } from 'mongoose';
import { ISalahTransaction } from './salah-transaction.interface';

export const SalahTransactionSchema = new Schema<ISalahTransaction>({
    historyId: { type: String, required: true, unique: true },
    masjidId: { type: String, required: true },
    prayerType: { type: String, required: true },
    salahMeaning: { type: Schema.Types.Mixed },
    rakat: { type: Schema.Types.Mixed },
    transcript: { type: String, required: true },
    audioPath: { type: String, required: true },
    audioDuration: { type: Number, required: true },
    processedAudioDuration: { type: Number, required: true },
    whisperCost: { type: Number, required: true, default: 0 },
    inputTokens: { type: Number, required: true, default: 0 },
    claudeInputCost: { type: Number, required: true, default: 0 },
    outputTokens: { type: Number, required: true, default: 0 },
    claudeOutputCost: { type: Number, required: true, default: 0 },
    totalCost: { type: Number, required: true, default: 0 },
}, {
    timestamps: true
});

// Add indexes on required fields
SalahTransactionSchema.index({ historyId: 1 });
SalahTransactionSchema.index({ masjidId: 1 });
SalahTransactionSchema.index({ prayerType: 1 });
SalahTransactionSchema.index({ audioPath: 1 });

// Compound indexes for common query patterns
SalahTransactionSchema.index({ masjidId: 1, prayerType: 1 });
SalahTransactionSchema.index({ masjidId: 1, createdAt: -1 });
SalahTransactionSchema.index({ createdAt: -1, totalCost: -1 });

// Pre-save middleware to calculate totalCost
SalahTransactionSchema.pre('save', function (next) {
    this.totalCost = this.whisperCost + this.claudeInputCost + this.claudeOutputCost;
    next();
});

export const SalahTransaction = model<ISalahTransaction>('SalahTransaction', SalahTransactionSchema);