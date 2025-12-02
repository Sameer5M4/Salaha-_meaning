/**
 * Represents a single Salah (Islamic prayer) transaction with AI processing metadata
 */
export interface ISalahTransaction {
    /** Unique identifier for this prayer transaction */
    historyId: string;

    /** ID of the mosque where the prayer was performed */
    masjidId: string;

    /** Type of Islamic prayer */
    prayerType: string;

    /** AI-generated meaning or interpretation of the prayer */
    salahMeaning: any;

    /** Number of prayer units (Rakat) performed */
    rakat: any;

    /** Text transcription of the prayer audio */
    transcript: string;

    /** File path or URL to the audio recording */
    audioPath: string;

    /** Duration of the original audio in milliseconds */
    audioDuration: number;

    /** Duration of the processed audio in milliseconds */
    processedAudioDuration: number;

    /** Cost for Whisper AI processing in USD */
    whisperCost: number;

    /** Number of tokens sent to Claude AI for processing */
    inputTokens: number;

    /** Cost for Claude AI input tokens in USD */
    claudeInputCost: number;

    /** Number of tokens returned by Claude AI */
    outputTokens: number;

    /** Cost for Claude AI output tokens in USD */
    claudeOutputCost: number;

    /** Total AI processing cost (whisperCost + claudeInputCost + claudeOutputCost) */
    totalCost: number;
}