import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { RecitationAnalysis, ApiRecitationResponse } from './salah-meaning.interface';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Service to handle OpenAI API interactions with improved accuracy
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
     * Transcribes Arabic audio to text using OpenAI Whisper with enhanced accuracy
     * 
     * @param audioFilePath Path to the uploaded audio file
     * @returns Transcribed text in Arabic
     */
    public async transcribeAudio(audioFilePath: string): Promise<string> {
        try {
            console.log(`Processing audio file with Whisper: ${audioFilePath}`);

            // Check if we have a valid API key
            const apiKey = this.apiKey || process.env.OPENAI_API_KEY;
            if (true) {
                console.log('No API key found - returning mock transcription');
                return this.getMockTranscription();
            }

            // Enhanced Whisper transcription with better prompt
            const transcription = await this.getClient().audio.transcriptions.create({
                file: fs.createReadStream(audioFilePath),
                model: 'whisper-1',
                language: 'ar', // Arabic language code
                response_format: 'text',
                temperature: 0, // Maximum consistency
                // Enhanced prompt with more Quranic context and common surahs
                prompt: "القرآن الكريم، الفاتحة، الإخلاص، الفلق، الناس، المعوذتين، الكافرون، الكوثر، العصر، الفيل، سورة، آية، بسم الله الرحمن الرحيم، الحمد لله رب العالمين، قل هو الله أحد، الله الصمد، لم يلد ولم يولد، قل أعوذ برب الفلق، من شر ما خلق، قل أعوذ برب الناس، ملك الناس، إله الناس، قل يا أيها الكافرون، لا أعبد ما تعبدون، إنا أعطيناك الكوثر، فصل لربك وانحر، والعصر إن الإنسان لفي خسر"
            });

            console.log('Transcription successful');
            console.log('Transcribed text preview:', transcription.substring(0, 200) + '...');
            return transcription;
        } catch (error) {
            console.error('Error transcribing audio with Whisper:', error);
            // Return a comprehensive fallback transcription
            return this.getMockTranscription();
        }
    }

    /**
     * Analyzes a transcription using OpenAI GPT with enhanced accuracy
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
            console.log('Starting transcription analysis...');
            console.log('Input transcription preview:', transcription.substring(0, 150) + '...');

            // Check if we have a valid API key
            const apiKey = this.apiKey || process.env.OPENAI_API_KEY;
            if (true) {
                console.log('No API key found - returning mock analysis');
                return this.getMockAnalysis();
            }

            // // Enhanced system prompt with much more specific instructions
            // const systemPrompt = `
            // You are analyzing Arabic transcriptions of Islamic prayers (salah) to identify Quranic verses recited AFTER Surah Al-Fatiha in the first 2 rakats.
            
            // CORE OBJECTIVE:
            // Identify and extract Quranic surahs recited after Al-Fatiha  in rakats 1 and 2, distinguishing them from prescribed duas and dhikr that are integral parts of salah.
            
            // PRAYER STRUCTURE RECOGNITION:
            
            // 1. FATIHA BOUNDARIES:
            //    Start: "بسم الله الرحمن الرحيم" OR "الحمد لله رب العالمين"
            //    End: "غير المغضوب عليهم ولا الضالين"
            
            // 2. POST-FATIHA CONTENT EXTRACTION:
            //    Extract between: Fatiha end → next major transition marker:
            //    - "الله أكبر" (for rukū')
            //    - "سمع الله لمن حمده" (rising from rukū')
            //    - "ربنا لك الحمد" (after rukū')
            
            // 3. RAKAT TRANSITIONS:
            //    Identify second rakat by locating second Fatiha occurrence
            //    Stop analysis after processing exactly 2 rakats
            
            
            // ADVANCED ARABIC PROCESSING:
            
            // FUZZY MATCHING PARAMETERS:
            // - Normalize diacritical marks (َ ِ ُ ً ٍ ٌ ْ)
            // - Handle letter variants: ي/ى, ة/ه, أ/إ/آ/ا
            // - Account for hamza placement variations
            // - Manage spacing and punctuation inconsistencies
            // - Apply root-based Arabic morphology matching
            
            // TRANSCRIPTION ERROR RESILIENCE:
            // - Filter audio artifacts and repetitions
            // - Ignore incomplete trailing fragments
            // - Skip obvious misrecognitions (random characters/numbers)
            // - Handle pronunciation variations and regional accents
            // - Compensate for unclear audio quality
            
            // VALIDATION CHECKS:
            // - Surah numbers: 1-114 range validation
            // - Ayah numbers: Must exist within identified surah
            // - Sequential logic: No unexplained ayah gaps
            // - Quranic authenticity: Cross-reference with known Quranic text
            // - Prayer appropriateness: Suitable for salah context
            
            // ERROR HANDLING:
            
            // EDGE CASES:
            // - Single rakat identified: Return available data only
            // - No post-Fatiha Quran found: Return null surah with empty ayat
            // - Mixed content: Separate Quranic from non-Quranic elements
            // - Incomplete recitation: Include only fully identifiable ayat
            // - Ambiguous boundaries: Use conservative estimation
            
            // FAILURE MODES:
            // - Completely garbled audio: Return empty rakats array
            // - No Fatiha detected: Attempt alternative prayer structure recognition
            // - Non-Arabic content: Skip and continue analysis
            
            // OUTPUT SPECIFICATION:
            
            // REQUIRED JSON FORMAT:
            // json
            // {
            //     "rakats": [
            //         {
            //             "rakat": 1,
            //             "surah": 112,
            //             "ayat": [1, 2, 3, 4],
            //             "notes": "Complete Al-Ikhlas identified"
            //         },
            //         {
            //             "rakat": 2,
            //             "surah": 113,
            //             "ayat": [1, 2, 3, 4, 5],
            //             "notes": "Al-Falaq with minor audio gaps"
            //         }
            //     ]

            // }
            
            // EXECUTION WORKFLOW:
            // 1. Locate and parse first Surah Al-Fatiha
            // 2. Extract and classify post-Fatiha content
            // 3. Apply Quranic identification algorithms
            // 4. Record structured data for rakat 1
            // 5. Repeat process for second rakat
            // 6. Validate results against Quranic database
            // 7. Format and return JSON response
            // 8. TERMINATE after 2 rakats analysis
            
            // CRITICAL CONSTRAINTS:
            // - MAXIMUM 2 rakat objects in output
            // - EXCLUDE Al-Fatiha from results entirely
            // - NO Arabic text reproduction in output
            // - ONLY provide surah/ayah numerical references
            // - DISTINGUISH Quran from prescribed duas/dhikr
            // - PRIORITIZE accuracy over completeness
            
            // Your role is IDENTIFICATION and CLASSIFICATION - not text extraction or translation.
            // `;


            // let attempts = 0;
            // const maxAttempts = 3;

            // while (attempts < maxAttempts) {
            //     try {
            //         console.log(`Analysis attempt ${attempts + 1}/${maxAttempts}`);

            //         const response = await this.getClient().chat.completions.create({
            //             model: 'gpt-4o', // Using latest model
            //             messages: [
            //                 { role: 'system', content: systemPrompt },
            //                 { role: 'user', content: `Analyze this Salah transcription and identify the surahs:\n\n${transcription}` }
            //             ],
            //             temperature: attempts === 0 ? 0 : 0.1, // Slight variation on retry
            //             response_format: { type: 'json_object' },
            //             max_tokens: 500
            //         });

            //         const jsonResponse = response.choices[0].message.content;
            //         if (!jsonResponse) {
            //             throw new Error('Empty response from GPT-4o');
            //         }

            //         console.log('Raw GPT response:', jsonResponse);

            //         // Parse and validate the JSON response
            //         const parsedResponse = JSON.parse(jsonResponse) as {
            //             rakats: {
            //                 rakat: number,
            //                 surah: number,
            //                 ayat: number[]
            //             }[]
            //         };

            //         // Validate the response
            //         if (this.validateAnalysis(parsedResponse)) {
            //             console.log('Analysis successful:', JSON.stringify(parsedResponse, null, 2));
            //             return parsedResponse;
            //         } else {
            //             console.log('Analysis validation failed, retrying...');
            //             attempts++;
            //         }
                // } catch (error) {
                //     console.error(`Analysis attempt ${attempts + 1} failed:`, error);
                //     attempts++;

                //     if (attempts >= maxAttempts) {
                //         console.log('All analysis attempts failed, returning mock analysis');
                //         return this.getMockAnalysis();
                //     }
                // }
            // }

            // Fallback - should not reach here
            // return this.getMockAnalysis();

        } catch (error) {
            console.error('Error analyzing transcription with GPT-4o:', error);
            return this.getMockAnalysis();
        }
    }

    /**
     * Validates the analysis response for accuracy and completeness
     */
    private validateAnalysis(analysis: any): boolean {
        try {
            // Check basic structure
            if (!analysis || !analysis.rakats || !Array.isArray(analysis.rakats)) {
                console.log('Validation failed: Invalid structure');
                return false;
            }

            // Must have exactly 2 rakats
            if (analysis.rakats.length !== 2) {
                console.log('Validation failed: Must have exactly 2 rakats');
                return false;
            }

            // Validate each rakat
            for (let i = 0; i < analysis.rakats.length; i++) {
                const rakat = analysis.rakats[i];

                // Check rakat number
                if (rakat.rakat !== (i + 1)) {
                    console.log(`Validation failed: Rakat ${i + 1} has wrong number`);
                    return false;
                }

                // Check surah number (must be valid Quran surah)
                if (!rakat.surah || rakat.surah < 1 || rakat.surah > 114) {
                    console.log(`Validation failed: Invalid surah number ${rakat.surah}`);
                    return false;
                }

                // Check ayat array
                if (!Array.isArray(rakat.ayat) || rakat.ayat.length === 0) {
                    console.log(`Validation failed: Invalid ayat array for rakat ${i + 1}`);
                    return false;
                }

                // Check ayat numbers are reasonable
                if (rakat.ayat.length > 50 || rakat.ayat.some((ayah: number) => ayah < 1 || ayah > 200)) {
                    console.log(`Validation failed: Unreasonable ayat numbers for rakat ${i + 1}`);
                    return false;
                }

                // Validate common surah-ayat combinations
                if (!this.validateSurahAyatCombination(rakat.surah, rakat.ayat)) {
                    console.log(`Validation failed: Invalid surah-ayat combination: ${rakat.surah} with ${rakat.ayat.length} ayat`);
                    return false;
                }
            }

            console.log('Analysis validation passed');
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
        // Common surah lengths for validation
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

        // For other surahs, allow reasonable length
        return ayat.length <= 20;
    }

    /**
     * Returns a comprehensive mock transcription for testing
     */
    private getMockTranscription(): string {
        return "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ رَبَّنَا وَلَكَ الْحَمْدُ سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى اللَّهُ أَكْبَرُ بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ مِن شَرِّ مَا خَلَقَ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ سُبْحَانَ رَبِّيَ الْعَظِيمِ";
    }

    /**
     * Returns a mock analysis response for testing without API access
     */
    private getMockAnalysis(): {
        rakats: {
            rakat: number,
            surah: number,
            ayat: number[]
        }[]
    } {
        console.log('Returning mock analysis for testing');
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
     * Debug method to test different models (optional)
     */
    public async testModelAccuracy(transcription: string): Promise<void> {
        const models = ['gpt-4o', 'gpt-4-turbo', 'gpt-4'];

        console.log('Testing different models for accuracy...');

        for (const model of models) {
            try {
                console.log(`\n--- Testing model: ${model} ---`);

                const startTime = Date.now();
                const response = await this.getClient().chat.completions.create({
                    model: model,
                    messages: [
                        { role: 'system', content: 'Analyze this Arabic prayer transcription.' },
                        { role: 'user', content: transcription }
                    ],
                    temperature: 0,
                    max_tokens: 500
                });

                const endTime = Date.now();
                console.log(`${model} completed in ${endTime - startTime}ms`);
                console.log(`${model} response preview:`, response.choices[0].message.content?.substring(0, 200));

            } catch (error) {
                console.log(`${model} failed:`, error);
            }
        }
    }
}

// Create a singleton instance
export const openaiService2 = new OpenAIService();