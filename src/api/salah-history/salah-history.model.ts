import { Schema, model } from 'mongoose';
import { ISalahHistory } from './salah-history.interface';

export const SalahHistorySchema = new Schema<ISalahHistory>({
    masjidId: { type: String, required: true },
    prayerType: { type: String, required: true },
    salahMeaning: { type: Schema.Types.Mixed },
    transcript: { type: String, required: true },
    audioPath: { type: String, required: true },
    rakat: { type: Schema.Types.Mixed },
    isRight: { type: Boolean, default: true },
    localizations: { type: [{ languageCode: String, salahMeaning: Schema.Types.Mixed }], default: [] },
    // message: { type: String, default: '' },
    reason: { type: String, default: '' },
    remark: { type: String, default: '' },
}, {
    timestamps: true
});

// Add indexes on required fields
SalahHistorySchema.index({ masjidId: 1 });
SalahHistorySchema.index({ prayerType: 1 });
SalahHistorySchema.index({ audioPath: 1 });

// Compound index for common query patterns
SalahHistorySchema.index({ masjidId: 1, prayerType: 1 });
SalahHistorySchema.index({ masjidId: 1, createdAt: -1 });

export const SalahHistory = model<ISalahHistory>('SalahHistory', SalahHistorySchema);
