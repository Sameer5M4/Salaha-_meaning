import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { RecitationAnalysis, ApiRecitationResponse } from './salah-meaning.interface';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Service to handle Whisper + Google AI interactions for Salah analysis
 * Using the latest @google/genai package (v1.5.1)
 */
export class GoogleAIService {
    private openai: OpenAI | null = null;
    private googleAI: GoogleGenAI | null = null;
    private openaiApiKey: string | null = null;
    private googleApiKey: string | null = null;

    /**
     * Set API keys directly
     */
    public setApiKeys(openaiKey: string, googleKey: string): void {
        this.openaiApiKey = openaiKey;
        this.googleApiKey = googleKey;
        // Reset clients so they will be recreated with new keys
        this.openai = null;
        this.googleAI = null;
        console.log('API keys set directly');
    }

    /**
     * Set OpenAI API key only
     */
    public setOpenAIApiKey(key: string): void {
        this.openaiApiKey = key;
        this.openai = null;
        console.log('OpenAI API key set directly');
    }

    /**
     * Set Google AI API key only
     */
    public setGoogleApiKey(key: string): void {
        this.googleApiKey = key;
        this.googleAI = null;
        console.log('Google AI API key set directly');
    }

    /**
     * Lazy initialization of the OpenAI client (for Whisper)
     */
    private getOpenAIClient(): OpenAI {
        if (this.openai === null) {
            const apiKey = this.openaiApiKey || process.env.OPENAI_API_KEY;

            if (!apiKey) {
                console.warn('⚠️ OPENAI_API_KEY not found. Transcription will use mock data.');
            } else {
                console.log('Using OpenAI API key starting with:', apiKey.substring(0, 8) + '...');
            }

            this.openai = new OpenAI({
                apiKey: apiKey || 'dummy-key',
            });
        }

        return this.openai;
    }

    /**
     * Lazy initialization of the Google AI client (latest SDK)
     */
    private getGoogleAIClient(): GoogleGenAI {
        if (this.googleAI === null) {
            const apiKey = this.googleApiKey || process.env.GOOGLE_API_KEY;

            if (!apiKey) {
                console.warn('⚠️ GOOGLE_API_KEY not found. Analysis will use mock data.');
                // Use dummy key to avoid initialization errors
                this.googleAI = new GoogleGenAI({ apiKey: 'dummy-key' });
            } else {
                console.log('Using Google AI API key starting with:', apiKey.substring(0, 8) + '...');
                this.googleAI = new GoogleGenAI({ apiKey: apiKey });
            }
        }

        return this.googleAI;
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

            // Check if we have a valid OpenAI API key
            const apiKey = this.openaiApiKey || process.env.OPENAI_API_KEY;
            if (!apiKey) {
                console.log('No OpenAI API key found - returning mock transcription');
                return this.getMockTranscription();
            }

            // Enhanced Whisper transcription
            const transcription = await this.getOpenAIClient().audio.transcriptions.create({
                file: fs.createReadStream(audioFilePath),
                model: 'whisper-1',
                language: 'ar',
                response_format: 'text',
                temperature: 0,
                // Enhanced prompt with Quranic context
                prompt: "القرآن الكريم، الفاتحة، الإخلاص، الفلق، الناس، المعوذتين، الكافرون، الكوثر، العصر، الفيل، سورة، آية، بسم الله الرحمن الرحيم، الحمد لله رب العالمين، قل هو الله أحد، الله الصمد، لم يلد ولم يولد، قل أعوذ برب الفلق، من شر ما خلق، قل أعوذ برب الناس، ملك الناس، إله الناس، قل يا أيها الكافرون، لا أعبد ما تعبدون، إنا أعطيناك الكوثر، فصل لربك وانحر، والعصر إن الإنسان لفي خسر"
            });

            console.log('Whisper transcription successful');
            console.log('Transcribed text preview:', transcription.substring(0, 200) + '...');
            return transcription;
        } catch (error) {
            console.error('Error transcribing audio with Whisper:', error);
            return this.getMockTranscription();
        }
    }

    /**
     * Analyzes a transcription using Google AI (latest Gemini SDK)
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
            console.log('Starting transcription analysis with Google AI (latest SDK)...');
            console.log('Input transcription preview:', transcription.substring(0, 150) + '...');

            // Check if we have a valid Google AI API key
            const apiKey = this.googleApiKey || process.env.GOOGLE_API_KEY;
            if (!apiKey) {
                console.log('No Google AI API key found - returning mock analysis');
                return this.getMockAnalysis();
            }

            // Enhanced system prompt with improved error handling and surah recognition
            const prompt = `You are a Quran expert specialized in analyzing imperfect Arabic transcriptions from Salah prayers. Your task is to identify Quranic surahs despite transcription errors, audio quality issues, and mixed content.

TRANSCRIPTION TO ANALYZE:
${transcription}

TASK: Return exactly 2 rakats with identified surahs and ayat numbers.

COMPREHENSIVE SURAH IDENTIFICATION PATTERNS:

SHORT SURAHS (Most Common):
- "قل هو الله أحد" / "قول هو الله أحد" → Surah 112 (Al-Ikhlas), ayat [1,2,3,4]
- "قل أعوذ برب الفلق" / "قول أعوذ برب الفلق" → Surah 113 (Al-Falaq), ayat [1,2,3,4,5]
- "قل أعوذ برب الناس" / "قول أعوذ برب الناس" → Surah 114 (An-Nas), ayat [1,2,3,4,5,6]
- "قل يا أيها الكافرون" → Surah 109 (Al-Kafirun), ayat [1,2,3,4,5,6]
- "إنا أعطيناك الكوثر" → Surah 108 (Al-Kawthar), ayat [1,2,3]
- "والعصر إن الإنسان" → Surah 103 (Al-Asr), ayat [1,2,3]
- "ألم تر كيف فعل ربك" → Surah 105 (Al-Fil), ayat [1,2,3,4,5]

LONGER SURAHS (Less Common):
- "قل اللهم مالك الملك" / "اللهم مالك الملك" → Surah 3 (Al-Imran), ayat [26,27]
- "سبحان ربك رب العزة" → Surah 37 (As-Saffat), ayat [180,181,182]
- "الله لا إله إلا هو الحي القيوم" → Surah 2 (Al-Baqarah), ayah [255]
- "إذا جاء نصر الله والفتح" → Surah 110 (An-Nasr), ayat [1,2,3]

ERROR-TOLERANT MATCHING RULES:
1. Focus on DISTINCTIVE opening phrases, ignore exact wording
2. Accept variations: "قل" vs "قول", missing diacritics, slight word changes
3. Look for semantic meaning patterns, not perfect recitation
4. Ignore transcription noise: "منها منها", "ولق وذكر", repeated meaningless words
5. Match core content even if surrounded by errors

COMPLETELY IGNORE:
- Al-Fatiha: "بسم الله الرحمن الرحيم الحمد لله رب العالمين..." (appears multiple times)
- Prayer Elements: "الله أكبر" (Takbir), "سمع الله لمن حمده" (Tasmee), "السلام عليكم" (Tasleem)
- Transcription Errors: Garbled text, meaningless repetitions, unclear audio artifacts
- Tasbih: "سبحان ربي العظيم/الأعلى" 
- ANY content that is clearly non-Quranic

ANALYSIS APPROACH:
1. Scan for distinctive surah opening phrases (especially "قل" surahs)
2. Identify 2 separate sections that could be different rakats
3. If uncertain, prioritize common short surahs (112, 113, 114)
4. Be conservative - only identify surahs you're confident about
5. Default to Al-Ikhlas (112) and Al-Falaq (113) if transcription is too unclear

CONFIDENCE GUIDELINES:
- High confidence: Clear distinctive phrases like "قل هو الله أحد"
- Medium confidence: Recognizable patterns with some errors
- Low confidence: Unclear transcription → use common defaults

SPECIAL HANDLING:
- If you find "قل اللهم مالك الملك" or sovereignty themes → Surah 3:26-27
- If you find "سبحان ربك رب العزة" at end → Surah 37:180-182
- Multiple Al-Fatiha recitations are normal → ignore all of them
- Prayer has structure: Fatiha + Surah + Prayer elements (repeat 2x)

IMPORTANT: Return ONLY valid JSON without markdown formatting. Be practical and error-tolerant.

Expected format:
{"rakats": [{"rakat": 1, "surah": 112, "ayat": [1,2,3,4]}, {"rakat": 2, "surah": 113, "ayat": [1,2,3,4,5]}]}`;

            let attempts = 0;
            const maxAttempts = 3;

            while (attempts < maxAttempts) {
                try {
                    console.log(`Google AI analysis attempt ${attempts + 1}/${maxAttempts}`);

                    // Using the latest Google AI SDK
                    const client = this.getGoogleAIClient();

                    const response = await client.models.generateContent({
                        model: 'gemini-2.0-flash-001', // Latest Gemini model
                        contents: prompt
                    });

                    console.log('Google AI response received', response);

                    // Extract text from the response structure
                    let jsonResponse: string;
                    if (typeof response.text === 'string') {
                        jsonResponse = response.text;
                    } else if (response.candidates && response.candidates[0] && response.candidates[0].content && response.candidates[0].content.parts && response.candidates[0].content.parts[0] && response.candidates[0].content.parts[0].text) {
                        jsonResponse = response.candidates[0].content.parts[0].text;
                    } else {
                        throw new Error('Could not extract text from Google AI response');
                    }

                    if (!jsonResponse) {
                        throw new Error('Empty response from Google AI');
                    }

                    console.log('Raw Google AI response:', jsonResponse);

                    // Clean the response - remove markdown code blocks if present
                    let cleanedResponse = jsonResponse.trim();
                    if (cleanedResponse.startsWith('```json')) {
                        cleanedResponse = cleanedResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
                    } else if (cleanedResponse.startsWith('```')) {
                        cleanedResponse = cleanedResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
                    }

                    console.log('Cleaned JSON response:', cleanedResponse);

                    // Parse and validate the JSON response
                    const parsedResponse = JSON.parse(cleanedResponse) as {
                        rakats: {
                            rakat: number,
                            surah: number,
                            ayat: number[]
                        }[]
                    };

                    // Validate the response
                    if (this.validateAnalysis(parsedResponse)) {
                        console.log('Google AI analysis successful:', JSON.stringify(parsedResponse, null, 2));
                        return parsedResponse;
                    } else {
                        console.log('Analysis validation failed, retrying...');
                        attempts++;
                    }
                } catch (error) {
                    console.error(`Google AI attempt ${attempts + 1} failed:`, error);
                    attempts++;

                    if (attempts >= maxAttempts) {
                        console.log('All Google AI attempts failed, returning mock analysis');
                        return this.getMockAnalysis();
                    }
                }
            }

            return this.getMockAnalysis();

        } catch (error) {
            console.error('Error analyzing transcription with Google AI:', error);
            return this.getMockAnalysis();
        }
    }

    /**
     * Validates the analysis response for accuracy and completeness
     */
    private validateAnalysis(analysis: any): boolean {
        try {
            if (!analysis || !analysis.rakats || !Array.isArray(analysis.rakats)) {
                console.log('Validation failed: Invalid structure');
                return false;
            }

            if (analysis.rakats.length !== 2) {
                console.log('Validation failed: Must have exactly 2 rakats');
                return false;
            }

            for (let i = 0; i < analysis.rakats.length; i++) {
                const rakat = analysis.rakats[i];

                if (rakat.rakat !== (i + 1)) {
                    console.log(`Validation failed: Rakat ${i + 1} has wrong number`);
                    return false;
                }

                if (!rakat.surah || rakat.surah < 1 || rakat.surah > 114) {
                    console.log(`Validation failed: Invalid surah number ${rakat.surah}`);
                    return false;
                }

                if (!Array.isArray(rakat.ayat) || rakat.ayat.length === 0) {
                    console.log(`Validation failed: Invalid ayat array for rakat ${i + 1}`);
                    return false;
                }

                if (rakat.ayat.length > 50 || rakat.ayat.some((ayah: number) => ayah < 1 || ayah > 200)) {
                    console.log(`Validation failed: Unreasonable ayat numbers for rakat ${i + 1}`);
                    return false;
                }

                if (!this.validateSurahAyatCombination(rakat.surah, rakat.ayat)) {
                    console.log(`Validation failed: Invalid surah-ayat combination: ${rakat.surah} with ${rakat.ayat.length} ayat`);
                    return false;
                }
            }

            console.log('Google AI analysis validation passed');
            return true;
        } catch (error) {
            console.error('Validation error:', error);
            return false;
        }
    }

    /**
     * Validates that surah and ayat combination is reasonable
     */
    private validateSurahAyatCombination(surah: number, ayat: number[]): boolean {
        const commonSurahLengths: { [key: number]: number } = {
            103: 3,  // Al-Asr
            108: 3,  // Al-Kawthar
            105: 5,  // Al-Fil
            109: 6,  // Al-Kafirun
            112: 4,  // Al-Ikhlas
            113: 5,  // Al-Falaq
            114: 6   // An-Nas
        };

        if (commonSurahLengths[surah]) {
            return ayat.length <= commonSurahLengths[surah];
        }

        return ayat.length <= 20;
    }

    /**
     * Returns a comprehensive mock transcription for testing
     */
    private getMockTranscription(): string {
        return "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ رَبَّنَا وَلَكَ الْحَمْدُ سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى اللَّهُ أَكْبَرُ بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ مِن شَرِّ مَا خَلَقَ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ سُبْحَانَ رَبِّيَ الْعَظِيمِ";
    }

    /**
     * Returns a mock analysis response for testing
     */
    private getMockAnalysis(): {
        rakats: {
            rakat: number,
            surah: number,
            ayat: number[]
        }[]
    } {
        console.log('Returning mock analysis for testing (Google AI)');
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
        };
    }

    /**
     * Compare accuracy between Google AI models
     */
    public async testDifferentModels(transcription: string): Promise<void> {
        const models = ['gemini-2.0-flash-001', 'gemini-1.5-flash', 'gemini-1.5-pro'];

        console.log('Testing different Google AI models...');

        for (const model of models) {
            try {
                console.log(`\n--- Testing model: ${model} ---`);

                const startTime = Date.now();
                const client = this.getGoogleAIClient();

                const response = await client.models.generateContent({
                    model: model,
                    contents: `Analyze this Arabic prayer: ${transcription.substring(0, 500)}`
                });

                const endTime = Date.now();
                console.log(`${model} completed in ${endTime - startTime}ms`);

                let responseText = '';
                if (typeof response.text === 'string') {
                    responseText = response.text;
                } else if (response.candidates && response.candidates[0] && response.candidates[0].content && response.candidates[0].content.parts && response.candidates[0].content.parts[0] && response.candidates[0].content.parts[0].text) {
                    responseText = response.candidates[0].content.parts[0].text;
                }

                console.log(`${model} response preview:`, responseText.substring(0, 200));

            } catch (error) {
                console.log(`${model} failed:`, error);
            }
        }
    }

    /**
     * Get service info and costs
     */
    public getServiceInfo(): {
        transcription: string,
        analysis: string,
        estimatedCost: string,
        features: string[]
    } {
        return {
            transcription: "OpenAI Whisper-1",
            analysis: "Google AI Gemini-2.0-Flash (Latest SDK)",
            estimatedCost: "~$0.06 (Whisper) + ~$0.0005 (Gemini 2.0) = ~$0.061 per 10-minute audio",
            features: [
                "Latest Google AI SDK (@google/genai v1.5.1)",
                "Gemini 2.0 Flash model (fastest and latest)",
                "JSON response cleaning and validation",
                "Multi-model testing capability",
                "Enhanced error handling and response parsing"
            ]
        };
    }
}

// Create a singleton instance
export const googleAIService = new GoogleAIService();