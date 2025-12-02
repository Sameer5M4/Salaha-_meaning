import { RecitationAnalysis, SurahRecitation, ApiRecitationResponse, RakatResponse } from './salah-meaning.interface';
import { openaiService } from './openai.service';
import { enrichmentService } from './enrichmentService';
import { mongoEnrichmentService } from './mongoEnrichmentService';

/**
 * Service to analyze salah recitations using OpenAI's GPT-4o.
 */
export class AnalyzerService {
    /**
     * Analyzes a transcription of salah recitation according to the requirements.
     * Uses OpenAI's GPT-4o to identify and structure Quranic verses from the recitation.
     * 
     * @param transcription Arabic text transcription of the salah recitation
     * @param languageCode Optional language code for translations (defaults to 'en')
     * @returns Structured analysis of the recitation
     */
    public async analyzeTranscription(transcription: string, languageCode: string = 'en'): Promise<RecitationAnalysis> {
        try {
            console.log('Sending transcription to OpenAI for analysis');

            // Use OpenAI's GPT-4o to analyze the transcription
            const analysis = await openaiService.analyzeTranscription(transcription) as ApiRecitationResponse;

            // Try to fix the response if it doesn't have the correct structure
            const fixedAnalysis = this.ensureCorrectStructure(analysis);

            // Set language code for enrichment
            mongoEnrichmentService.setLanguageCode(languageCode);

            // Enrich the analysis with full Quranic text and word breakdown from MongoDB
            console.log('Enriching analysis with Quranic text from MongoDB');
            const enrichedAnalysis = await mongoEnrichmentService.enrichAnalysis(fixedAnalysis);

            // Return the enriched analysis
            return enrichedAnalysis;
        } catch (error) {
            console.error('Error analyzing transcription:', error);
            // Return a basic structure with empty recitations if analysis fails
            return {
                recitation: [
                    { rakat: 1 },
                    { rakat: 2 }
                ]
            };
        }
    }

    /**
     * Ensures that the analysis response has the correct structure, fixing it if necessary
     * 
     * @param analysis The analysis response to check and fix
     * @returns A fixed analysis response with the correct structure
     */
    private ensureCorrectStructure(analysis: ApiRecitationResponse): ApiRecitationResponse {
        // If recitation is missing or not an array, create an empty one
        if (!analysis.recitation || !Array.isArray(analysis.recitation)) {
            console.warn('Missing recitation array, creating empty one');
            analysis.recitation = [
                { rakat: 1, recited: [] },
                { rakat: 2, recited: [] }
            ];
            return analysis;
        }

        // Ensure we have exactly 2 rakats
        if (analysis.recitation.length !== 2) {
            console.warn(`Expected 2 rakats, got ${analysis.recitation.length}. Fixing...`);

            const fixed: RakatResponse[] = [];

            // Keep up to 2 existing rakats
            for (let i = 0; i < Math.min(2, analysis.recitation.length); i++) {
                const rakat = analysis.recitation[i];
                // Ensure rakat number is correct and recited property exists
                fixed.push({
                    ...rakat,
                    rakat: i + 1,
                    recited: Array.isArray(rakat.recited) ? rakat.recited : []
                });
            }

            // Add missing rakats if needed
            while (fixed.length < 2) {
                fixed.push({
                    rakat: fixed.length + 1,
                    recited: []
                });
            }

            analysis.recitation = fixed;
        } else {
            // Fix rakat numbers if they exist but are incorrect
            analysis.recitation = analysis.recitation.map((rakat, index) => {
                return {
                    ...rakat,
                    rakat: index + 1,
                    recited: Array.isArray(rakat.recited) ? rakat.recited : []
                };
            });
        }

        return analysis;
    }
}

// Create a singleton instance
export const analyzerService = new AnalyzerService();
