import mongoose, { Schema, Document } from 'mongoose';
import { autoIncrementMiddleware } from '../counter/counter.middleware';
import { ILanguage } from './language.interface';
import { auditDcumentModel } from '../../common/auditDocument/auditDocument.model';
import { softDeletePlugin, SoftDeleteModel } from '../../common/extension/mongooseExtention';

// Mongoose schema for the Language model
const LanguageSchema: Schema<ILanguage> = new Schema({
    languageId: {
        type: Number,
        unique: true,
    },
    code: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true
    },
    nativeName: {
        type: String,
        required: true
    },
    readingDirection: {
        type: String,
        enum: ['LTR', 'RTL'],
        default: 'LTR'
    },
    ...auditDcumentModel
}, {
    collection: 'refLanguages',
    timestamps: true,
});

// Adding indexes
LanguageSchema.index({ languageId: 1 }, { unique: true }); // Unique index on languageId
LanguageSchema.index({ code: 1 }); // Index on code for faster queries
LanguageSchema.index({ status: 1 }); // Index on code for faster queries
LanguageSchema.index({ isDeleted: 1 });

LanguageSchema.plugin(softDeletePlugin);
autoIncrementMiddleware(LanguageSchema, { collectionName: 'Language', fields: ['languageId'] });

export const Language = mongoose.model<ILanguage, SoftDeleteModel<ILanguage>>('Language', LanguageSchema);