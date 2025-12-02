
import { Types, Document } from 'mongoose';

export interface ILocalization {
    languageCode: string;
    translation: string;
    tafseer: string;
    runTranslation: string;
}

export interface IQuranVerse {
    chapter: number;
    verse: number;
    arabic: string;
    end: string;
    end_line: number;
    hizb: number;
    juz: number;
    line: string;
    localizations: ILocalization[];
    manzil: number;
    page: number;
    ruku: number;
    transliteration: string;
    words: number;
    majidi: string;
    id: number;
    wordIds: string;
    indpak: string;
    indpakEnd: string;
    indpakLine: string;
    indpakPage: number;
    indpakJuz: number;
    uthmanic: string;
    wordPointers: string;
}

