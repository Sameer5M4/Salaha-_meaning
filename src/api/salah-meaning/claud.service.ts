import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';
import { RecitationAnalysis, ApiRecitationResponse } from './salah-meaning.interface';
import dotenv from 'dotenv';

// Define the analysis response type
interface RakatAnalysis {
    rakat: number;
    surah: number;
    ayat: number[];
}

interface AnalysisResponse {
    rakats: RakatAnalysis[];
    usage: any;
}

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Service to handle Claude API interactions
 */
export class ClaudeService {
    private claude: Anthropic | null = null;
    private apiKey: string | null = null;

    /**
     * Set API key directly (alternative to using environment variables)
     */
    public setApiKey(key: string): void {
        this.apiKey = key;
        // Reset client so it will be recreated with the new key
        this.claude = null;
        console.log('Claude API key set directly');
    }

    /**
     * Lazy initialization of the Claude client
     * Only initializes when needed and avoids startup errors
     */
    private getClient(): Anthropic {
        if (this.claude === null) {
            // Check for API key in environment or directly set
            const apiKey = this.apiKey || process.env.ANTHROPIC_API_KEY;

            if (!apiKey) {
                console.warn('⚠️ ANTHROPIC_API_KEY not found in environment variables. Using mock response mode.');
            } else {
                console.log('Using Claude API key starting with:', apiKey.substring(0, 8) + '...');
            }

            // Create the client with available key or a dummy key
            this.claude = new Anthropic({
                apiKey: apiKey || 'dummy-key',  // Use dummy key to avoid initialization errors
            });
        }

        return this.claude;
    }

    /**
     * Transcribes Arabic audio to text using Claude
     * Note: Claude doesn't have native audio transcription, so this would need to be handled differently
     * You might want to use a separate service like AssemblyAI, Deepgram, or keep Whisper for this part
     * 
     * @param audioFilePath Path to the uploaded audio file
     * @returns Transcribed text in Arabic
     */
    public async transcribeAudio(audioFilePath: string): Promise<string> {
        console.log(`⚠️ Note: Claude doesn't support audio transcription. Consider using OpenAI Whisper, AssemblyAI, or Deepgram for this step.`);
        console.log(`Audio file path: ${audioFilePath}`);

        // Check if we have a valid API key
        const apiKey = this.apiKey || process.env.ANTHROPIC_API_KEY;
        if (!apiKey) {
            console.log('No API key found - returning mock transcription');
            // Return a mock transcription for testing without API key
            return "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سُبْحَانَ رَبِّيَ الْعَظِيمِ سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ رَبَّنَا وَلَكَ الْحَمْدُ سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى سُبْحَانَ رَبِّيَ الْأَعْلَى اللَّهُ أَكْبَرُ بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ مِن شَرِّ مَا خَلَقَ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ سُبْحَانَ رَبِّيَ الْعَظِيمِ";
        }

        // For now, return mock data since Claude doesn't handle audio
        // You would integrate with another service here
        return "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ";
    }

    /**
     * Analyzes a transcription using Claude
     * 
     * @param transcription Arabic text transcription of the salah recitation
     * @returns Structured analysis of the recitation
     */
    public async analyzeTranscription(transcription: string): Promise<AnalysisResponse> {
        try {
            // Check if we have a valid API key
            const apiKey = this.apiKey || process.env.ANTHROPIC_API_KEY;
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
               - Surah number (integer)
               - Ayah number(s) (integer array)
               - DO NOT include the full text or word breakdown - we will fetch this separately
            
            4. Output rules:
               - Return EXACTLY 2 objects in the rakats array (one per rakat)
               - If no Quranic verses beyond Al-Fatiha are found in a rakat, use empty ayat array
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
            - Once 2 rakats are complete, immediately return the JSON without processing any additional content
            - Return ONLY the JSON object, no additional text or explanation
            `;

            const response = await this.getClient().messages.create({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 1000,
                temperature: 0,
                system: systemPrompt,
                messages: [
                    {
                        role: 'user',
                        content: `Please analyze this Arabic transcription from Salah and return the JSON structure for the first 2 rakats:\n\n${transcription}`
                    }
                ]
            });


            const jsonResponse = response.content[0].type === 'text' ? response.content[0].text : '';
            if (!jsonResponse) {
                throw new Error('Empty response from Claude');
            }

            // Clean the response to extract just the JSON
            let cleanedResponse = jsonResponse.trim();

            // Remove any markdown code blocks if present
            if (cleanedResponse.startsWith('```json')) {
                cleanedResponse = cleanedResponse.replace(/```json\n?/, '').replace(/\n?```$/, '');
            } else if (cleanedResponse.startsWith('```')) {
                cleanedResponse = cleanedResponse.replace(/```\n?/, '').replace(/\n?```$/, '');
            }

            // Parse the JSON response
            const parsedResponse = { ...JSON.parse(cleanedResponse), usage: response.usage } as AnalysisResponse;
            console.log('Parsed response:', parsedResponse);
            console.log('Claude analysis successful');
            return parsedResponse;
        } catch (error) {
            console.error('Error analyzing transcription with Claude:', error);
            // Return a mock response in case of error
            return {
                "rakats": [
                    {
                        "rakat": 1,
                        "surah": 0,
                        "ayat": []
                    },
                    {
                        "rakat": 2,
                        "surah": 0,
                        "ayat": []
                    }
                ]
                ,
                "usage": {
                    "input_tokens": 0,
                    "cache_creation_input_tokens": 0,
                    "cache_read_input_tokens": 0,
                    "output_tokens": 0,
                    "service_tier": 'standard'
                }
            }
        }
    }

    /**
     * Returns a mock analysis response for testing without API access
     */
    getMockAnalysis(): AnalysisResponse {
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
            ],
            "usage": {
                "input_tokens": 0,
                "cache_creation_input_tokens": 0,
                "cache_read_input_tokens": 0,
                "output_tokens": 0,
                "service_tier": 'standard'
            }
        }
    }
}

// Create a singleton instance
export const claudeService = new ClaudeService();