import { Schema, model } from 'mongoose';
import { IUserMasjid } from './user-masjid.interface';


const MasjidSchema: Schema<IUserMasjid> = new Schema({
    userId: { type: String, required: true },
    masjidId: { type: [String], required: true },
    masjidIdsDetail: { type: [
        {
            masjidId: { type: String, required: true },
            isFavorite: { type: Boolean, default: false },
        }
    ], default: [], _id: false },
}, {
    timestamps: true
});

// Add indexes on required fields
MasjidSchema.index({ userId: 1 }, { unique: true }); // Ensure unique userId
MasjidSchema.index({ masjidId: 1 });
MasjidSchema.index({ 'masjidIdsDetail.masjidId': 1 });
MasjidSchema.index({ 'masjidIdsDetail.isFavorite': 1 });

// Compound indexes for common query patterns
MasjidSchema.index({ userId: 1, 'masjidIdsDetail.isFavorite': 1 });

export const UserMasjid = model<IUserMasjid>('UserMasjid', MasjidSchema);

