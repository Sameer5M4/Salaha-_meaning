import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { RecitationAnalysis, ApiRecitationResponse } from './salah-meaning.interface';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Service to handle OpenAI API interactions
 */
export class OpenAIService {
    private openai: OpenAI | null = null;
    private apiKey: string | null = null;

    /**
     * Set API key directly (alternative to using environment variables)
     */
    public setApiKey(key: string): void {
        this.apiKey = key;
        // Reset client so it will be recreated with the new key
        this.openai = null;
        console.log('API key set directly');
    }

    /**
     * Lazy initialization of the OpenAI client
     * Only initializes when needed and avoids startup errors
     */
    private getClient(): OpenAI {
        if (this.openai === null) {
            // Check for API key in environment or directly set
            const apiKey = this.apiKey || process.env.OPENAI_API_KEY;

            if (!apiKey) {
                console.warn('⚠️ OPENAI_API_KEY not found in environment variables. Using mock response mode.');
            } else {
                console.log('Using OpenAI API key starting with:', apiKey.substring(0, 8) + '...');
            }

            // Create the client with available key or a dummy key
            this.openai = new OpenAI({
                apiKey: apiKey || 'dummy-key',  // Use dummy key to avoid initialization errors
            });
        }

        return this.openai;
    }

    /**
     * Transcribes Arabic audio to text using OpenAI Whisper
     * 
     * @param audioFilePath Path to the uploaded audio file
     * @returns Transcribed text in Arabic
     */
    public async transcribeAudio(audioFilePath: string): Promise<string> {
        try {
            console.log(`Processing audio file with Whisper: ${audioFilePath}`);

            // Check if we have a valid API key
            const apiKey = this.apiKey || process.env.OPENAI_API_KEY;
            if (!apiKey) {
                console.log('No API key found - returning mock transcription');
                // Return a mock transcription for testing without API key
                return "";
                // return "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ رَبَّنَا وَلَكَ الْحَمْدُ سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى اللَّهُ أَكْبَرُ بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ مِن شَرِّ مَا خَلَقَ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ سُبْحَانَ رَبِّيَ الْعَظِيمِ";
            }

            // Real API call if we have an API key
            // const transcription = await this.getClient().audio.transcriptions.create({
            //     file: fs.createReadStream(audioFilePath),
            //     model: 'whisper-1',
            //     language: 'ar', // Arabic language code
            //     response_format: 'text',
            //     temperature: 0,
            //     prompt: "القرآن الكريم، الصلاة، الدعاء، تلاوة، بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"
            // });

            const transcription = await this.getClient().audio.transcriptions.create({
                file: fs.createReadStream(audioFilePath),
                model: 'whisper-1',
                language: 'ar',
                response_format: 'text',
                temperature: 0,
                prompt: "القرآن الكريم، الصلاة، الدعاء، تلاوة، الفاتحة، الركوع، السجود، الله أكبر، آمين، سورة، آية، قراءة، تكبير، تسبيح، دعاء"
            });
            // const transcription = await this.getClient().audio.transcriptions.create({
            //     file: fs.createReadStream(audioFilePath),
            //     model: 'whisper-1',
            //     language: 'ar',
            //     response_format: 'text',
            //     temperature: 0,
            //     prompt: "القرآن الكريم، سورة، آية، تلاوة، ترتيل، تجويد، " +
            //         "الفاتحة، البقرة، آل عمران، النساء، المائدة، الأنعام، " +
            //         "الكهف، مريم، طه، الأنبياء، الحج، المؤمنون، النور، " +
            //         "الفرقان، يس، الصافات، ص، الزمر، غافر، فصلت، " +
            //         "الدخان، الجاثية، الأحقاف، محمد، الفتح، الحجرات، " +
            //         "الرحمن، الواقعة، الحديد، المجادلة، الحشر، الممتحنة، " +
            //         "الصف، الجمعة، المنافقون، التغابن، الطلاق، التحريم، " +
            //         "الملك، القلم، الحاقة، المعارج، نوح، الجن، المزمل، " +
            //         "المدثر، القيامة، الإنسان، المرسلات، النبأ، النازعات، " +
            //         "عبس، التكوير، الانفطار، المطففين، الانشقاق، البروج، " +
            //         "الطارق، الأعلى، الغاشية، الفجر، البلد، الشمس، الليل، " +
            //         "الضحى، الشرح، التين، العلق، القدر، البينة، الزلزلة، " +
            //         "العاديات، القارعة، التكاثر، العصر، الهمزة، الفيل، " +
            //         "قريش، الماعون، الكوثر، الكافرون، النصر، المسد، " +
            //         "الإخلاص، الفلق، الناس، " +
            //         "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، " +
            //         "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ، " +
            //         "الرَّحْمَنِ الرَّحِيمِ، مَالِكِ يَوْمِ الدِّينِ، " +
            //         "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ، " +
            //         "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ، " +
            //         "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ، " +
            //         "غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ، " +
            //         "اللَّهُ أَكْبَرُ، سُبْحَانَ رَبِّيَ الْعَظِيمِ، " +
            //         "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ، رَبَّنَا وَلَكَ الْحَمْدُ، " +
            //         "سُبْحَانَ رَبِّيَ الْأَعْلَى، التَّحِيَّاتُ لِلَّهِ، " +
            //         "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ، السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ"
            // });

            console.log('Transcription successful');
            return transcription;
        } catch (error) {
            console.error('Error transcribing audio with Whisper:', error);

            // Return a fallback transcription in case of error
            return "";
            // return "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ";
        }
    }

    /**
     * Analyzes a transcription using OpenAI GPT-4o
     * 
     * @param transcription Arabic text transcription of the salah recitation
     * @returns Structured analysis of the recitation
     */
    public async analyzeTranscription(transcription: string): Promise<{
        rakats: {
            rakat: number,
            surah: number,
            ayat: number[]
        }[]
    }> {
        try {
            // Check if we have a valid API key
            const apiKey = this.apiKey || process.env.OPENAI_API_KEY;
            if (!apiKey) {
                console.log('No API key found - returning mock analysis');
                // Return a mock analysis for testing without API key
                return this.getMockAnalysis();
            }


            const systemPrompt = `
            You are a Quran and Salah expert specialized in analyzing Arabic transcriptions from prayer recitations.
            
            TASK OVERVIEW:
            - Analyze the transcribed Arabic text from Salah (Islamic prayer) recitation
            - Identify Quranic verses recited, focusing on content AFTER Surah Al-Fatiha
            - Return structured JSON data for precisely the first 2 rakats (prayer units)
            - IMPORTANT: Once you have identified data for 2 rakats, TERMINATE analysis immediately and return the JSON
            
            SPECIFIC REQUIREMENTS:
            1. IGNORE these elements (do NOT include in output):
               - Surah Al-Fatiha
               - Takbir ("Allahu Akbar")
               - Tasbih phrases ("Subhana Rabbiyal Azeem", "Subhana Rabbiyal A'la")
               - All other non-Quranic prayer formulas
               - Background noise, unclear audio segments, or non-speech sounds
               - Any non-Quranic content or casual speech
            
            2. INCLUDE these Quranic elements:
               - Regular Quranic verses from any Surah (except Al-Fatiha)
               - Quranic duas that appear in Salah (e.g., Rabbana atina fid-dunya hasanah, Rabbighfirli, etc.)
               - Any authentic Quranic supplication recited during the prayer
            
            3. For each identified Quranic portion, ONLY provide:
               - Surah name in both Arabic and English
               - Surah number (integer)
               - Ayah number(s) (integer)
               - DO NOT include the full text or word breakdown - we will fetch this separately
            
            4. Output rules:
               - Return EXACTLY 2 objects in the recitation array (one per rakat)
               - If no Quranic verses beyond Al-Fatiha are found in a rakat, include an empty object
               - Ensure ayah numbers are sequential and accurate
               - Verify Surah numbers match official Quran indexing
               - STOP processing once 2 rakats are identified - do not analyze further
            
            5. Audio Processing Guidelines:
               - Filter out background noise, breathing sounds, or unclear segments
               - Focus only on clear Quranic recitation
               - If audio quality is poor for a segment, skip it rather than guessing
            
            6. JSON FORMAT REQUIREMENTS:
               - Return valid, parseable JSON only
               - Follow exactly this structure:
            {
              "rakats": [
                {"rakat": 1, "surah": 112, "ayat": [1, 2, 3, 4]},
                {"rakat": 2, "surah": 113, "ayat": [1, 2, 3, 4, 5]}
              ]
            }
            
            IMPORTANT NOTES:
            - Your job is ONLY to identify which surahs and ayah numbers were recited - don't include any text or translations as we will fetch those from our database
            - Quranic duas within Salah should be included with their proper surah and ayah references
            -2 rakats are complete, immediately return the JSON without processing any additional content
            `;

            const response = await this.getClient().chat.completions.create({
                model: 'gpt-4o',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: transcription }
                ],
                temperature: 0,
                response_format: { type: 'json_object' }
            });

            const jsonResponse = response.choices[0].message.content;
            if (!jsonResponse) {
                throw new Error('Empty response from GPT-4o');
            }

            // Parse the JSON response
            const parsedResponse = JSON.parse(jsonResponse) as {
                rakats: {
                    rakat: number,
                    surah: number,
                    ayat: number[]
                }[]
            };
            return parsedResponse;
        } catch (error) {
            console.error('Error analyzing transcription with GPT-4o:', error);
            // Return a mock response in case of error
            return this.getMockAnalysis();
        }
    }

    /**
     * Returns a mock analysis response for testing without API access
     */
    public getMockAnalysis(): {
        rakats: {
            rakat: number,
            surah: number,
            ayat: number[]
        }[]
    } {
        // Ensure the mock data follows the exact required format
        return {
            "rakats": [
                {
                    "rakat": 1,
                    "surah": 112,
                    "ayat": [1, 2, 3, 4]
                },
                {
                    "rakat": 2,
                    "surah": 113,
                    "ayat": [1, 2, 3, 4, 5]
                }
            ]
        }
    }
}
// Create a singleton instance
export const openaiService = new OpenAIService();
