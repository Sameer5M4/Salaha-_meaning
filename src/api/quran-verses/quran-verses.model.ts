import { Schema, model } from 'mongoose';
import { ILocalization, IQuranVerse } from './quran-verses.interface';

const localizationSchema = new Schema<ILocalization>({
    languageCode: String,
    translation: String,
    tafseer: String,
    runTranslation: String
});

const quranVerseSchema = new Schema<IQuranVerse>({
    chapter: Number,
    verse: Number,
    arabic: String,
    end: String,
    end_line: Number,
    hizb: Number,
    juz: Number,
    line: String,
    localizations: [localizationSchema],
    manzil: Number,
    page: Number,
    ruku: Number,
    transliteration: String,
    words: Number,
    majidi: String,
    id: Number,
    wordIds: String,
    indpak: String,
    indpakEnd: String,
    indpakLine: String,
    indpakPage: Number,
    indpakJuz: Number,
    uthmanic: String,
    wordPointers: String
}, {
    collection: 'quranVersesUpdated2'
});

// Add indexes on commonly queried fields
quranVerseSchema.index({ chapter: 1 });
quranVerseSchema.index({ verse: 1 });
quranVerseSchema.index({ juz: 1 });
quranVerseSchema.index({ page: 1 });
quranVerseSchema.index({ id: 1 });
quranVerseSchema.index({ indpakPage: 1 });

// Compound indexes for common query patterns
quranVerseSchema.index({ chapter: 1, verse: 1 }, { unique: true });
quranVerseSchema.index({ juz: 1, page: 1 });
quranVerseSchema.index({ chapter: 1, verse: 1, page: 1 });

export const QuranVerse = model<IQuranVerse>('quranVersesUpdated2', quranVerseSchema);