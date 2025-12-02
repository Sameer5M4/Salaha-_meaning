// Define types for the recitation analysis

export interface Word {
    text: string;
}

export interface Ayah {
    ayah_number: number;
    text: string;
    translation?: string;
    run_translation?: string; // Full running translation of the verse
    words: string[];
    word_translations?: string[]; // Word-by-word translations
}

export interface SurahRecitation {
    rakat: number;
    surah_name?: string;
    surah_name_ar?: string;
    surah_name_en?: string;
    surah_name_arabic?: string;
    surah_name_english?: string;
    surah_number?: number;
    ayahs?: Ayah[];
    recited?: Array<any>; // For the newer format in the API response
}

export interface StaticRecitation {
    arabic: string;
    translation: string;
    type: 'opening_takbir' | 'fatiha' | 'ruku' | 'sujood' | 'tashahhud' | 'standing_phrase' | 'sitting_phrase' | 'closing_salutation';
}

export interface RakatStructure {
    rakat: number;
    components: (StaticRecitation | {
        type: 'variable_surah';
        recitation: SurahRecitation;
    })[];
}

export interface RecitationAnalysis {
    recitation: SurahRecitation[];
    complete_salah?: RakatStructure[];
}

// For Firebase notifications
export interface RecitationAnalysisResult extends RecitationAnalysis {
    id?: string;
    userId?: string;
    createdAt?: Date | string;
    audioUrl?: string;
    transcription?: string;
}

// Response types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

// Request types for audio processing
export interface AudioProcessRequest {
    audioUrl?: string;
    transcription?: string;
}

// Define types for the API response format
export interface SurahAyahResponse {
    number: number;
    arabic?: string;
    translation?: string;
    run_translation?: string; // Full running translation
    words?: string[];
    word_translations?: string[]; // Word-by-word translations
}

export interface SurahResponse {
    name: {
        arabic: string;
        english: string;
    };
    number: number;
    ayat: SurahAyahResponse[];
}

export interface RecitedResponse {
    surah: SurahResponse;
}

export interface RakatResponse {
    rakat: number;
    recited: RecitedResponse[];
}

export interface ApiRecitationResponse {
    recitation: RakatResponse[];
}
  