import { Schema, model } from 'mongoose';
import { IMasjid } from './masjid.interface';

const MasjidSchema: Schema<IMasjid> = new Schema({
    masjidId: { type: String, required: true, unique: true },
    masjidName: { type: String, required: true },
    masjidAddress: { type: String, default: null },
    lat: { type: String, default: null },
    lng: { type: String, default: null },
    city: { type: String, default: null },
    imageUrl: { type: String, required: true },
    localLanguage: { type: String, default: null },
    primaryLanguage: { type: String, required: true },
    userId: { type: String, required: true },
    isSurahFatihaEnabled:{type:Boolean , default:false},
    fcmToken: { type: String },
    tokens: { type: [String], default: [] },
    credits: {
        available: { type: Number, default: 0 },
        total_purchased: { type: Number, default: 0 },
        total_used: { type: Number, default: 0 },
        last_updated: { type: Date, default: Date.now }
    }
}, {
    timestamps: true
});

// Add indexes on required fields
MasjidSchema.index({ masjidId: 1 });

MasjidSchema.index({ lat: 1, lng: 1 }); // For geospatial queries

export const Masjid = model<IMasjid>('Masjid', MasjidSchema);