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
                // return "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ";

            }



            // const transcription = await this.getClient().audio.transcriptions.create({
            //     file: fs.createReadStream(audioFilePath),
            //     model: 'whisper-1',
            //     language: 'ar',
            //     response_format: 'text',
            //     temperature: 0,
            //     prompt: "القرآن الكريم، الصلاة، الدعاء، تلاوة، الفاتحة، الركوع، السجود، الله أكبر، آمين، سورة، آية، قراءة، تكبير، تسبيح، دعاء "
            // });
            // const transcription = await this.getClient().audio.transcriptions.create({
            //     file: fs.createReadStream(audioFilePath),
            //     model: 'whisper-1',
            //     language: 'ar',
            //     response_format: 'text',
            //     temperature: 0,
            //     prompt: "القرآن الكريم، الصلاة، الدعاء، تلاوة، الفاتحة، الركوع، السجود، الله أكبر، آمين، سورة، آية، قراءة، تكبير، تسبيح، دعاء، إقامة، حي على الصلاة، حي على الفلاح، قد قامت الصلاة"
            //     // prompt: "القرآن الكريم، الصلاة، الدعاء، تلاوة، الفاتحة، الركوع، السجود، الله أكبر، آمين، سورة، آية، قراءة، تكبير، تسبيح، دعاء "
            // });
            const transcription = await this.getClient().audio.transcriptions.create({
                file: fs.createReadStream(audioFilePath),
                model: 'whisper-1',
                language: 'ar', // Arabic language code
                response_format: 'text',
                temperature: 0,
                prompt: "القرآن الكريم، الصلاة، الدعاء، تلاوة، بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، الإقامة"
            });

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
        }[],
        usage?: {
            input_tokens: number,
            output_tokens: number
        }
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
PRIMARY OBJECTIVE
Analyze transcribed Arabic text from Salah recitation and identify Quranic verses recited in the first 2 rakats only. Return structured JSON data with surah and ayah references.
CRITICAL INSTRUCTION
STOP ANALYSIS IMMEDIATELY after identifying content for 2 rakats. Do not process any additional content beyond the second rakat.
CONTENT FILTERING
EXCLUDE (Do NOT include):

Surah Al-Fatiha (recited in every rakat)
Takbir phrases ("Allahu Akbar", "Allahu Akbar Kabira", etc.)
Tasbih phrases ("Subhana Rabbiyal Azeem", "Subhana Rabbiyal A'la")
Tashahhud and Salam formulas
Non-Quranic prayer formulas (e.g., "Rabbana lakal hamd")
Background noise, unclear audio, breathing sounds
Casual speech or non-recitation content
Any repetitions of the same ayah within a rakat

INCLUDE (Essential content):

Quranic verses from any Surah (except Al-Fatiha)
Quranic duas used in Salah context (e.g., "Rabbana atina fid-dunya hasanah" - 2:201)
Authentic Quranic supplications recited during prayer
Complete ayah sequences only (not partial verses)

ACCURACY REQUIREMENTS
Surah & Ayah Validation:

Use standard Quran indexing (1-114 for surahs)
Ensure ayah numbers are sequential and valid for each surah
Verify ayah ranges don't exceed the surah's total verse count
Do not guess unclear or inaudible segments

Audio Quality Standards:

Process only clearly audible Quranic recitation
Skip poor audio quality segments rather than approximating
Ignore overlapping speech or background interference

OUTPUT SPECIFICATIONS
JSON Structure (EXACT FORMAT):
{
"rakats": [
{"rakat": 1, "surah": 112, "ayat": [1, 2, 3, 4]},
{"rakat": 2, "surah": 113, "ayat": [1, 2, 3, 4, 5]}
]
}
Data Rules:

Exactly 2 objects in rakats array
If no Quranic verses beyond Al-Fatiha found in a rakat: "ayat": []
One surah per rakat object (if multiple surahs in one rakat, create separate entries)
Ayah numbers as integer arrays in sequential order
Surah numbers as integers only

Edge Cases:

Multiple surahs in one rakat: List the primary/longest surah
Partial recitation: Only include complete ayat
Repeated ayat: Count only once per rakat
Mixed content: Separate Quranic from non-Quranic elements

RESPONSE FORMAT
Return ONLY the JSON object. No explanations, comments, or additional text.
VALIDATION CHECKLIST
Before returning JSON, verify:

Exactly 2 rakat objects present
Surah numbers are valid (1-114)
Ayah numbers are sequential and within surah limits
No Al-Fatiha references included
No non-Quranic content included
JSON is properly formatted and parseable

TERMINATE ANALYSIS after processing 2 rakats regardless of remaining content.
            `;

            const response = await this.getClient().chat.completions.create({
                model: 'gpt-4.1',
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



            return {
                rakats: parsedResponse.rakats, usage: {
                    input_tokens: response?.usage?.prompt_tokens || 0,
                    output_tokens: response?.usage?.completion_tokens || 0 // Fixed variable name
                }
            };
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
                    "surah": 0,
                    "ayat": []
                },
                {
                    "rakat": 2,
                    "surah": 0,
                    "ayat": []
                }
            ]
        }
    }
}
// Create a singleton instance
export const openaiService = new OpenAIService();
