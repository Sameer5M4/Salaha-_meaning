import { QuranVerse } from './quran-verses.model';
import { IQuranVerse } from './quran-verses.interface';
// Updated interfaces with multi-language support
interface VerseResponse {
    ayahNumber: number;
    text: string;
    tafseer: string;
    runTranslation: string;
    words: string[];
    wordTranslations: string[];
    languageCode?: string; // NEW: Language identifier
}

interface MultiLanguageVerseResponse {
    ayahNumber: number;
    text: string; // Arabic text
    words: string[]; // Arabic words
    translations: VerseResponse[]; // Array of translations for different languages
}

// NEW: Language-separated response structure
interface LanguageSeparatedSurahResponse {
    [languageCode: string]: SurahResponse[];
}

interface SurahRequest {
    rakat: number;
    surah: number;
    ayat: number[];
}

interface SurahResponse {
    rakat: number;
    surahName: string;
    surahNameEn: string;
    surah: number;
    ayat: VerseResponse[] | MultiLanguageVerseResponse[]; // Support both single and multi-language
}
const surahs = [
    { "number": 1, "arabic": "سُوْرَةُ الْفَاتِحَة", "transliteration": "Surat Al-Fatihah", "english": "The Opening" },
    { "number": 2, "arabic": "سُوْرَةُ الْبَقَرَة", "transliteration": "Surat Al-Baqarah", "english": "The Cow" },
    { "number": 3, "arabic": "سُوْرَةُ اٰلِ عِمْرَان", "transliteration": "Surat Aal-E-Imran", "english": "The Family of Imran" },
    { "number": 4, "arabic": "سُوْرَةُ النِّسَآء", "transliteration": "Surat An-Nisa", "english": "The Women" },
    { "number": 5, "arabic": "سُوْرَةُ الْمَآئِدَة", "transliteration": "Surat Al-Ma’idah", "english": "The Table Spread" },
    { "number": 6, "arabic": "سُوْرَةُ الْاَنْعَام", "transliteration": "Surat Al-An’am", "english": "The Cattle" },
    { "number": 7, "arabic": "سُوْرَةُ الْاَعْرَاف", "transliteration": "Surat Al-A’raf", "english": "The Heights" },
    { "number": 8, "arabic": "سُوْرَةُ الْاَنْفَال", "transliteration": "Surat Al-Anfal", "english": "The Spoils of War" },
    { "number": 9, "arabic": "سُوْرَةُ التَّوْبَة", "transliteration": "Surat At-Tawbah", "english": "The Repentance" },
    { "number": 10, "arabic": "سُوْرَةُ يُوْنُس", "transliteration": "Surat Yunus", "english": "Jonah" },
    { "number": 11, "arabic": "سُوْرَةُ هُوْد", "transliteration": "Surat Hud", "english": "Hud" },
    { "number": 12, "arabic": "سُوْرَةُ يُوْسُف", "transliteration": "Surat Yusuf", "english": "Joseph" },
    { "number": 13, "arabic": "سُوْرَةُ الرَّعْد", "transliteration": "Surat Ar-Ra’d", "english": "The Thunder" },
    { "number": 14, "arabic": "سُوْرَةُ إِبْرَاهِيْم", "transliteration": "Surat Ibrahim", "english": "Abraham" },
    { "number": 15, "arabic": "سُوْرَةُ الْحِجْر", "transliteration": "Surat Al-Hijr", "english": "The Rocky Tract" },
    { "number": 16, "arabic": "سُوْرَةُ النَّحْل", "transliteration": "Surat An-Nahl", "english": "The Bee" },
    { "number": 17, "arabic": "سُوْرَةُ الإِسْرَاء", "transliteration": "Surat Al-Isra", "english": "The Night Journey" },
    { "number": 18, "arabic": "سُوْرَةُ الْكَهْف", "transliteration": "Surat Al-Kahf", "english": "The Cave" },
    { "number": 19, "arabic": "سُوْرَةُ مَرْيَم", "transliteration": "Surat Maryam", "english": "Mary" },
    { "number": 20, "arabic": "سُوْرَةُ طٰهٰ", "transliteration": "Surat Taha", "english": "Ta-Ha" },
    { "number": 21, "arabic": "سُوْرَةُ الْأَنْبِيَاء", "transliteration": "Surat Al-Anbiya", "english": "The Prophets" },
    { "number": 22, "arabic": "سُوْرَةُ الْحَجّ", "transliteration": "Surat Al-Hajj", "english": "The Pilgrimage" },
    { "number": 23, "arabic": "سُوْرَةُ الْمُؤْمِنُوْن", "transliteration": "Surat Al-Mu’minun", "english": "The Believers" },
    { "number": 24, "arabic": "سُوْرَةُ النُّوْر", "transliteration": "Surat An-Nur", "english": "The Light" },
    { "number": 25, "arabic": "سُوْرَةُ الْفُرْقَان", "transliteration": "Surat Al-Furqan", "english": "The Criterion" },
    { "number": 26, "arabic": "سُوْرَةُ الشُّعَرَاء", "transliteration": "Surat Ash-Shu’ara", "english": "The Poets" },
    { "number": 27, "arabic": "سُوْرَةُ النَّمْل", "transliteration": "Surat An-Naml", "english": "The Ant" },
    { "number": 28, "arabic": "سُوْرَةُ الْقَصَص", "transliteration": "Surat Al-Qasas", "english": "The Stories" },
    { "number": 29, "arabic": "سُوْرَةُ الْعَنْكَبُوْت", "transliteration": "Surat Al-Ankabut", "english": "The Spider" },
    { "number": 30, "arabic": "سُوْرَةُ الرُّوْم", "transliteration": "Surat Ar-Rum", "english": "The Romans" },
    { "number": 31, "arabic": "سُوْرَةُ لُقْمَان", "transliteration": "Surat Luqman", "english": "Luqman" },
    { "number": 32, "arabic": "سُوْرَةُ السَّجْدَة", "transliteration": "Surat As-Sajdah", "english": "The Prostration" },
    { "number": 33, "arabic": "سُوْرَةُ الْأَحْزَاب", "transliteration": "Surat Al-Ahzab", "english": "The Combined Forces" },
    { "number": 34, "arabic": "سُوْرَةُ سَبَأ", "transliteration": "Surat Saba", "english": "Sheba" },
    { "number": 35, "arabic": "سُوْرَةُ فَاطِر", "transliteration": "Surat Fatir", "english": "The Originator" },
    { "number": 36, "arabic": "سُوْرَةُ يٰسٓ", "transliteration": "Surat Ya-Sin", "english": "Ya-Sin" },
    { "number": 37, "arabic": "سُوْرَةُ الصَّافَّات", "transliteration": "Surat As-Saffat", "english": "Those who set the Ranks" },
    { "number": 38, "arabic": "سُوْرَةُ صٓ", "transliteration": "Surat Sad", "english": "The Letter Sad" },
    { "number": 39, "arabic": "سُوْرَةُ الزُّمَر", "transliteration": "Surat Az-Zumar", "english": "The Troops" },
    { "number": 40, "arabic": "سُوْرَةُ غَافِر", "transliteration": "Surat Ghafir", "english": "The Forgiver" },
    { "number": 41, "arabic": "سُوْرَةُ فُصِّلَت", "transliteration": "Surat Fussilat", "english": "Explained in Detail" },
    { "number": 42, "arabic": "سُوْرَةُ الشُّوْرٰى", "transliteration": "Surat Ash-Shura", "english": "The Consultation" },
    { "number": 43, "arabic": "سُوْرَةُ الزُّخْرُف", "transliteration": "Surat Az-Zukhruf", "english": "The Ornaments of Gold" },
    { "number": 44, "arabic": "سُوْرَةُ الدُّخَان", "transliteration": "Surat Ad-Dukhan", "english": "The Smoke" },
    { "number": 45, "arabic": "سُوْرَةُ الْجَاثِيَة", "transliteration": "Surat Al-Jathiyah", "english": "The Crouching" },
    { "number": 46, "arabic": "سُوْرَةُ الْأَحْقَاف", "transliteration": "Surat Al-Ahqaf", "english": "The Wind-Curved Sandhills" },
    { "number": 47, "arabic": "سُوْرَةُ مُحَمَّد", "transliteration": "Surat Muhammad", "english": "Muhammad" },
    { "number": 48, "arabic": "سُوْرَةُ الْفَتْح", "transliteration": "Surat Al-Fath", "english": "The Victory" },
    { "number": 49, "arabic": "سُوْرَةُ الْحُجُرَات", "transliteration": "Surat Al-Hujurat", "english": "The Rooms" },
    { "number": 50, "arabic": "سُوْرَةُ قٓ", "transliteration": "Surat Qaf", "english": "The Letter Qaf" },
    { "number": 51, "arabic": "سُوْرَةُ الذَّارِيَات", "transliteration": "Surat Adh-Dhariyat", "english": "The Winnowing Winds" },
    { "number": 52, "arabic": "سُوْرَةُ الطُّوْر", "transliteration": "Surat At-Tur", "english": "The Mount" },
    { "number": 53, "arabic": "سُوْرَةُ النَّجْم", "transliteration": "Surat An-Najm", "english": "The Star" },
    { "number": 54, "arabic": "سُوْرَةُ الْقَمَر", "transliteration": "Surat Al-Qamar", "english": "The Moon" },
    { "number": 55, "arabic": "سُوْرَةُ الرَّحْمٰن", "transliteration": "Surat Ar-Rahman", "english": "The Beneficent" },
    { "number": 56, "arabic": "سُوْرَةُ الْوَاقِعَة", "transliteration": "Surat Al-Waqi’ah", "english": "The Inevitable" },
    { "number": 57, "arabic": "سُوْرَةُ الْحَدِيْد", "transliteration": "Surat Al-Hadid", "english": "The Iron" },
    { "number": 58, "arabic": "سُوْرَةُ الْمُجَادَلَة", "transliteration": "Surat Al-Mujadilah", "english": "The Pleading Woman" },
    { "number": 59, "arabic": "سُوْرَةُ الْحَشْر", "transliteration": "Surat Al-Hashr", "english": "The Exile" },
    { "number": 60, "arabic": "سُوْرَةُ الْمُمْتَحَنَة", "transliteration": "Surat Al-Mumtahanah", "english": "The Woman to be Examined" },
    { "number": 61, "arabic": "سُوْرَةُ الصَّفّ", "transliteration": "Surat As-Saff", "english": "The Ranks" },
    { "number": 62, "arabic": "سُوْرَةُ الْجُمُعَة", "transliteration": "Surat Al-Jumu’ah", "english": "The Congregation" },
    { "number": 63, "arabic": "سُوْرَةُ الْمُنَافِقُوْن", "transliteration": "Surat Al-Munafiqun", "english": "The Hypocrites" },
    { "number": 64, "arabic": "سُوْرَةُ التَّغَابُن", "transliteration": "Surat At-Taghabun", "english": "The Mutual Disillusion" },
    { "number": 65, "arabic": "سُوْرَةُ الطَّلَاق", "transliteration": "Surat At-Talaq", "english": "The Divorce" },
    { "number": 66, "arabic": "سُوْرَةُ التَّحْرِيْم", "transliteration": "Surat At-Tahrim", "english": "The Prohibition" },
    { "number": 67, "arabic": "سُوْرَةُ الْمُلْك", "transliteration": "Surat Al-Mulk", "english": "The Sovereignty" },
    { "number": 68, "arabic": "سُوْرَةُ الْقَلَم", "transliteration": "Surat Al-Qalam", "english": "The Pen" },
    { "number": 69, "arabic": "سُوْرَةُ الْحَاقَّة", "transliteration": "Surat Al-Haqqah", "english": "The Reality" },
    { "number": 70, "arabic": "سُوْرَةُ الْمَعَارِج", "transliteration": "Surat Al-Ma’arij", "english": "The Ascending Stairways" },
    { "number": 71, "arabic": "سُوْرَةُ نُوْح", "transliteration": "Surat Nuh", "english": "Noah" },
    { "number": 72, "arabic": "سُوْرَةُ الْجِنّ", "transliteration": "Surat Al-Jinn", "english": "The Jinn" },
    { "number": 73, "arabic": "سُوْرَةُ الْمُزَّمِّل", "transliteration": "Surat Al-Muzzammil", "english": "The Enshrouded One" },
    { "number": 74, "arabic": "سُوْرَةُ الْمُدَّثِّر", "transliteration": "Surat Al-Muddaththir", "english": "The Cloaked One" },
    { "number": 75, "arabic": "سُوْرَةُ الْقِيَامَة", "transliteration": "Surat Al-Qiyamah", "english": "The Resurrection" },
    { "number": 76, "arabic": "سُوْرَةُ الإِنْسَان", "transliteration": "Surat Al-Insan", "english": "The Man" },
    { "number": 77, "arabic": "سُوْرَةُ الْمُرْسَلَات", "transliteration": "Surat Al-Mursalat", "english": "The Emissaries" },
    { "number": 78, "arabic": "سُوْرَةُ النَّبَأ", "transliteration": "Surat An-Naba", "english": "The Announcement" },
    { "number": 79, "arabic": "سُوْرَةُ النَّازِعَات", "transliteration": "Surat An-Nazi’at", "english": "Those who Drag Forth" },
    { "number": 80, "arabic": "سُوْرَةُ عَبَس", "transliteration": "Surat ‘Abasa", "english": "He Frowned" },
    { "number": 81, "arabic": "سُوْرَةُ التَّكْوِيْر", "transliteration": "Surat At-Takwir", "english": "The Overthrowing" },
    { "number": 82, "arabic": "سُوْرَةُ الإِنْفِطَار", "transliteration": "Surat Al-Infitar", "english": "The Cleaving" },
    { "number": 83, "arabic": "سُوْرَةُ المُطَفِّفِيْن", "transliteration": "Surat Al-Mutaffifin", "english": "The Defrauders" },
    { "number": 84, "arabic": "سُوْرَةُ الإِنْشِقَاق", "transliteration": "Surat Al-Inshiqaq", "english": "The Splitting Open" },
    { "number": 85, "arabic": "سُوْرَةُ الْبُرُوْج", "transliteration": "Surat Al-Buruj", "english": "The Mansions of the Stars" },
    { "number": 86, "arabic": "سُوْرَةُ الطَّارِق", "transliteration": "Surat At-Tariq", "english": "The Nightcomer" },
    { "number": 87, "arabic": "سُوْرَةُ الْأَعْلَى", "transliteration": "Surat Al-A’la", "english": "The Most High" },
    { "number": 88, "arabic": "سُوْرَةُ الْغَاشِيَة", "transliteration": "Surat Al-Ghashiyah", "english": "The Overwhelming" },
    { "number": 89, "arabic": "سُوْرَةُ الْفَجْر", "transliteration": "Surat Al-Fajr", "english": "The Dawn" },
    { "number": 90, "arabic": "سُوْرَةُ الْبَلَد", "transliteration": "Surat Al-Balad", "english": "The City" },
    { "number": 91, "arabic": "سُوْرَةُ الشَّمْس", "transliteration": "Surat Ash-Shams", "english": "The Sun" },
    { "number": 92, "arabic": "سُوْرَةُ اللَّيْل", "transliteration": "Surat Al-Layl", "english": "The Night" },
    { "number": 93, "arabic": "سُوْرَةُ الضُّحَى", "transliteration": "Surat Ad-Duha", "english": "The Morning Hours" },
    { "number": 94, "arabic": "سُوْرَةُ الشَّرْح", "transliteration": "Surat Ash-Sharh", "english": "The Relief" },
    { "number": 95, "arabic": "سُوْرَةُ التِّيْن", "transliteration": "Surat At-Tin", "english": "The Fig" },
    { "number": 96, "arabic": "سُوْرَةُ الْعَلَق", "transliteration": "Surat Al-‘Alaq", "english": "The Clot" },
    { "number": 97, "arabic": "سُوْرَةُ الْقَدْر", "transliteration": "Surat Al-Qadr", "english": "The Power" },
    { "number": 98, "arabic": "سُوْرَةُ الْبَيِّنَة", "transliteration": "Surat Al-Bayyinah", "english": "The Clear Proof" },
    { "number": 99, "arabic": "سُوْرَةُ الزَّلْزَلَة", "transliteration": "Surat Az-Zalzalah", "english": "The Earthquake" },
    { "number": 100, "arabic": "سُوْرَةُ الْعَادِيَات", "transliteration": "Surat Al-‘Adiyat", "english": "The Chargers" },
    { "number": 101, "arabic": "سُوْرَةُ الْقَارِعَة", "transliteration": "Surat Al-Qari’ah", "english": "The Calamity" },
    { "number": 102, "arabic": "سُوْرَةُ التَّكَاثُر", "transliteration": "Surat At-Takathur", "english": "The Rivalry" },
    { "number": 103, "arabic": "سُوْرَةُ الْعَصْر", "transliteration": "Surat Al-‘Asr", "english": "The Declining Day" },
    { "number": 104, "arabic": "سُوْرَةُ الْهُمَزَة", "transliteration": "Surat Al-Humazah", "english": "The Slanderer" },
    { "number": 105, "arabic": "سُوْرَةُ الْفِيْل", "transliteration": "Surat Al-Fil", "english": "The Elephant" },
    { "number": 106, "arabic": "سُوْرَةُ قُرَيْش", "transliteration": "Surat Quraysh", "english": "Quraysh" },
    { "number": 107, "arabic": "سُوْرَةُ الْمَاعُوْن", "transliteration": "Surat Al-Ma’un", "english": "The Small Kindnesses" },
    { "number": 108, "arabic": "سُوْرَةُ الْكَوْثَر", "transliteration": "Surat Al-Kawthar", "english": "The Abundance" },
    { "number": 109, "arabic": "سُوْرَةُ الْكَافِرُوْن", "transliteration": "Surat Al-Kafirun", "english": "The Disbelievers" },
    { "number": 110, "arabic": "سُوْرَةُ النَّصْر", "transliteration": "Surat An-Nasr", "english": "The Divine Support" },
    { "number": 111, "arabic": "سُوْرَةُ الْمَسَد", "transliteration": "Surat Al-Masad", "english": "The Palm Fiber" },
    { "number": 112, "arabic": "سُوْرَةُ الإِخْلَاص", "transliteration": "Surat Al-Ikhlas", "english": "The Sincerity" },
    { "number": 113, "arabic": "سُوْرَةُ الْفَلَق", "transliteration": "Surat Al-Falaq", "english": "The Daybreak" },
    { "number": 114, "arabic": "سُوْرَةُ النَّاس", "transliteration": "Surat An-Nas", "english": "Mankind" }
]
class QuranVerseService {

    /**
     * EXISTING FUNCTION: Get a single verse by chapter and verse number
     */
    async getVerseByChapterAndVerse(
        chapter: number,
        verse: number,
        language: string = 'en'
    ): Promise<VerseResponse | null> {
        try {
            console.log(`Fetching verse ${verse} from chapter ${chapter} for language ${language}`);

            // Find the verse
            const verseDoc: IQuranVerse | null = await QuranVerse.findOne({
                chapter: chapter,
                verse: verse
            });

            if (!verseDoc) {
                return null;
            }

            // Get translation for the specified language
            const localization = verseDoc.localizations.find(
                loc => loc.languageCode === language
            );

            if (!localization) {
                throw new Error(`Translation not found for language: ${language}`);
            }

            // Split Arabic text by || delimiter
            const arabicWords = verseDoc.indpak.split('||');

            // Split translation by || delimiter
            const translationWords = localization.translation.split('||');

            return {
                ayahNumber: verse,
                text: arabicWords.join(' '),
                tafseer: localization.tafseer,
                runTranslation: localization.runTranslation,
                words: arabicWords,
                wordTranslations: translationWords,
                languageCode: language
            };

        } catch (error) {
            console.error('Error fetching verse:', error);
            throw error;
        }
    }

    /**
     * UPDATED FUNCTION: Get multiple surahs with single or multiple language support
     * Returns language-separated structure when multiple languages are requested
     */
    async getMultipleSurahs(
        surahRequests: SurahRequest[],
        languages: string | string[] = 'ur' // Can be single language or array of languages
    ): Promise<SurahResponse[] | LanguageSeparatedSurahResponse> {
        try {
            // Convert single language to array for consistent processing
            const languageArray = Array.isArray(languages) ? languages : [languages];
            const isMultiLanguage = languageArray.length > 1;

            console.log(`Fetching multiple surahs for language(s): ${languageArray.join(', ')}`);

            if (isMultiLanguage) {
                // OPTIMIZED: Fetch all verses in one go for each surah request
                return await this.getMultipleSurahsLanguageSeparated(surahRequests, languageArray);
            } else {
                // Single language response (existing behavior)
                return await this.getMultipleSurahsSingleLanguage(surahRequests, languageArray[0]);
            }
        } catch (error) {
            console.error('Error fetching multiple surahs:', error);
            throw error;
        }
    }

    /**
     * OPTIMIZED: Get multiple surahs for a single language
     */
    private async getMultipleSurahsSingleLanguage(
        surahRequests: SurahRequest[],
        language: string
    ): Promise<SurahResponse[]> {
        const result: SurahResponse[] = [];

        for (const surahRequest of surahRequests) {
            if (!surahRequest.ayat || surahRequest.ayat.length === 0) {
                continue; // Skip if no ayat specified
            }

            // OPTIMIZED: Fetch all verses for this surah in one query
            const verseDocuments = await QuranVerse.find({
                chapter: surahRequest.surah,
                verse: { $in: surahRequest.ayat }
            }).sort({ verse: 1 });

            const ayatResponses: VerseResponse[] = [];

            for (const verseDoc of verseDocuments) {
                const localization = verseDoc.localizations.find(
                    loc => loc.languageCode === language
                );

                if (localization) {
                    const arabicWords = verseDoc.indpak.split('||');
                    const translationWords = localization.translation.split('||');

                    ayatResponses.push({
                        ayahNumber: verseDoc.verse,
                        text: arabicWords.join(' '),
                        tafseer: localization.tafseer,
                        runTranslation: localization.runTranslation,
                        words: arabicWords,
                        wordTranslations: translationWords,
                        languageCode: language
                    });
                }
            }

            const surahInfo = surahs.find(surah => surah.number === surahRequest.surah);
            result.push({
                rakat: surahRequest.rakat,
                surahName: surahInfo?.arabic || 'Unknown',
                surahNameEn: surahInfo?.transliteration || 'Unknown',
                surah: surahRequest.surah,
                ayat: ayatResponses
            });
        }

        return result;
    }

    /**
     * OPTIMIZED: Get multiple surahs with language-separated structure
     */
    private async getMultipleSurahsLanguageSeparated(
        surahRequests: SurahRequest[],
        languages: string[]
    ): Promise<LanguageSeparatedSurahResponse> {
        const languageSeparatedResponse: LanguageSeparatedSurahResponse = {};

        // Initialize arrays for each language
        for (const language of languages) {
            languageSeparatedResponse[language] = [];
        }

        // Process each surah request
        for (const surahRequest of surahRequests) {
            if (!surahRequest.ayat || surahRequest.ayat.length === 0) {
                continue; // Skip if no ayat specified
            }

            // OPTIMIZED: Fetch all verses for this surah in one query
            const verseDocuments = await QuranVerse.find({
                chapter: surahRequest.surah,
                verse: { $in: surahRequest.ayat }
            }).sort({ verse: 1 });

            const surahInfo = surahs.find(surah => surah.number === surahRequest.surah);

            // Create separate structure for each language
            for (const language of languages) {
                const ayatResponses: VerseResponse[] = [];

                for (const verseDoc of verseDocuments) {
                    const localization = verseDoc.localizations.find(
                        loc => loc.languageCode === language
                    );

                    if (localization) {
                        const arabicWords = verseDoc.indpak.split('||');
                        const translationWords = localization.translation.split('||');

                        ayatResponses.push({
                            ayahNumber: verseDoc.verse,
                            text: arabicWords.join(' '),
                            tafseer: localization.tafseer,
                            runTranslation: localization.runTranslation,
                            words: arabicWords,
                            wordTranslations: translationWords,
                            languageCode: language
                        });
                    }
                }

                // Push to the language-specific array
                languageSeparatedResponse[language].push({
                    rakat: surahRequest.rakat,
                    surahName: surahInfo?.arabic || 'Unknown',
                    surahNameEn: surahInfo?.transliteration || 'Unknown',
                    surah: surahRequest.surah,
                    ayat: ayatResponses
                });
            }
        }

        return languageSeparatedResponse;
    }

    /**
     * NEW FUNCTION: Get a single verse with multiple language translations
     */
    async getVerseWithMultipleLanguages(
        chapter: number,
        verse: number,
        languages: string[] = ['en', 'ur'] // Default languages
    ): Promise<MultiLanguageVerseResponse | null> {
        try {
            console.log(`Fetching verse ${verse} from chapter ${chapter} for languages: ${languages.join(', ')}`);
            return await this.getVerseWithMultipleLanguagesInternal(chapter, verse, languages);
        } catch (error) {
            console.error('Error fetching verse with multiple languages:', error);
            throw error;
        }
    }

    /**
     * NEW FUNCTION: Get all available languages for a specific verse
     */
    async getAvailableLanguagesForVerse(
        chapter: number,
        verse: number
    ): Promise<string[]> {
        try {
            const verseDoc: IQuranVerse | null = await QuranVerse.findOne({
                chapter: chapter,
                verse: verse
            });

            if (!verseDoc) {
                return [];
            }

            return verseDoc.localizations.map(loc => loc.languageCode);
        } catch (error) {
            console.error('Error fetching available languages:', error);
            throw error;
        }
    }

    /**
     * NEW FUNCTION: Get verses with specific language combinations
     */
    async getVersesWithLanguageCombinations(
        requests: { chapter: number; verse: number; languages: string[] }[]
    ): Promise<MultiLanguageVerseResponse[]> {
        try {
            const result: MultiLanguageVerseResponse[] = [];

            for (const request of requests) {
                const verse = await this.getVerseWithMultipleLanguagesInternal(
                    request.chapter,
                    request.verse,
                    request.languages
                );

                if (verse) {
                    result.push(verse);
                }
            }

            return result;
        } catch (error) {
            console.error('Error fetching verses with language combinations:', error);
            throw error;
        }
    }

    /**
     * NEW FUNCTION: Get complete surah in multiple languages
     */
    async getCompleteSurahWithMultipleLanguages(
        surahNumber: number,
        languages: string[] = ['en', 'ur']
    ): Promise<MultiLanguageVerseResponse[]> {
        try {
            console.log(`Fetching complete surah ${surahNumber} for languages: ${languages.join(', ')}`);

            // Get all verses for this surah
            const verseDocuments = await QuranVerse.find({
                chapter: surahNumber
            }).sort({ verse: 1 });

            const result: MultiLanguageVerseResponse[] = [];

            for (const verseDoc of verseDocuments) {
                const multiLangVerse = await this.getVerseWithMultipleLanguagesInternal(
                    surahNumber,
                    verseDoc.verse,
                    languages
                );

                if (multiLangVerse) {
                    result.push(multiLangVerse);
                }
            }

            return result;
        } catch (error) {
            console.error('Error fetching complete surah with multiple languages:', error);
            throw error;
        }
    }

    /**
     * NEW FUNCTION: Search verses by text in specific language
     */
    async searchVersesByText(
        searchText: string,
        language: string = 'en',
        limit: number = 10
    ): Promise<VerseResponse[]> {
        try {
            console.log(`Searching verses for text: "${searchText}" in language: ${language}`);

            const verseDocuments = await QuranVerse.find({
                $or: [
                    { [`localizations.${language}.translation`]: { $regex: searchText, $options: 'i' } },
                    { [`localizations.${language}.runTranslation`]: { $regex: searchText, $options: 'i' } },
                    { [`localizations.${language}.tafseer`]: { $regex: searchText, $options: 'i' } }
                ]
            }).limit(limit);

            const result: VerseResponse[] = [];

            for (const verseDoc of verseDocuments) {
                const verse = await this.getVerseByChapterAndVerse(
                    verseDoc.chapter,
                    verseDoc.verse,
                    language
                );

                if (verse) {
                    result.push(verse);
                }
            }

            return result;
        } catch (error) {
            console.error('Error searching verses:', error);
            throw error;
        }
    }

    /**
     * HELPER FUNCTION: Internal method for multi-language verse fetching
     */
    private async getVerseWithMultipleLanguagesInternal(
        chapter: number,
        verse: number,
        languages: string[]
    ): Promise<MultiLanguageVerseResponse | null> {
        try {
            // Find the verse
            const verseDoc: IQuranVerse | null = await QuranVerse.findOne({
                chapter: chapter,
                verse: verse
            });

            if (!verseDoc) {
                return null;
            }

            // Split Arabic text by || delimiter
            const arabicWords = verseDoc.indpak.split('||');

            // Get translations for all requested languages
            const translations: VerseResponse[] = [];
            for (const language of languages) {
                const localization = verseDoc.localizations.find(
                    loc => loc.languageCode === language
                );

                if (localization) {
                    // Split translation by || delimiter
                    const translationWords = localization.translation.split('||');

                    translations.push({
                        ayahNumber: verse,
                        text: arabicWords.join(' '),
                        tafseer: localization.tafseer,
                        runTranslation: localization.runTranslation,
                        words: arabicWords,
                        wordTranslations: translationWords,
                        languageCode: language
                    });
                } else {
                    console.warn(`Translation not found for language: ${language}`);
                }
            }

            if (translations.length === 0) {
                return null;
            }

            return {
                ayahNumber: verse,
                text: arabicWords.join(' '),
                words: arabicWords,
                translations: translations
            };

        } catch (error) {
            console.error('Error fetching verse with multiple languages internally:', error);
            throw error;
        }
    }
}

export default new QuranVerseService();