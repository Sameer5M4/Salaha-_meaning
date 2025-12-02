
import { Translate } from '@google-cloud/translate/build/src/v2';
import path from 'path';
import config from '../config/config';

interface TranslatedResult {
    languageCode: string;
    [key: string]: any; // Object to hold translations for a specific language
}

const keyFilePath = path.resolve(__dirname, '../../../superapp-437406-c94fb0236bf6.json');
const translate = new Translate({ keyFilename: keyFilePath });

export const trueFalse = [
    { "languageCode": "hi", "TRUE": "सही", "FALSE": "ग़लत" },
    { "languageCode": "ro-ur", "TRUE": "Sahi", "FALSE": "Ghalat" },
    { "languageCode": "te", "TRUE": "నిజం", "FALSE": "తప్పు" },
    { "languageCode": "bn", "TRUE": "সত্য", "FALSE": "মিথ্যা" },
    { "languageCode": "ma", "TRUE": "ശരി", "FALSE": "തെറ്റ്" },
    { "languageCode": "kn", "TRUE": "ನಿಜ", "FALSE": "ತಪ್ಪು" },
    { "languageCode": "ta", "TRUE": "உண்மை", "FALSE": "பொய்" },
    { "languageCode": "fr", "TRUE": "Vrai", "FALSE": "Faux" },
    { "languageCode": "ms", "TRUE": "Betul", "FALSE": "Salah" },
    { "languageCode": "es", "TRUE": "Verdadero", "FALSE": "Falso" },
    { "languageCode": "tr", "TRUE": "Doğru", "FALSE": "Yanlış" },
    { "languageCode": "id", "TRUE": "Benar", "FALSE": "Salah" },
    { "languageCode": "ur", "TRUE": "صحیح", "FALSE": "غلط" }
]

function getTranslation(value: 'TRUE' | 'FALSE', languageCode: string) {

    // Find the language entry
    const translation = trueFalse.find(entry => entry.languageCode === languageCode);

    // If translation or languageCode is not found, return a default message
    if (!translation) {
        return `Translation for language code '${languageCode}' not found.`;
    }

    // Return "TRUE" or "FALSE" translation based on the boolean value
    return value == 'TRUE' ? translation.TRUE : translation.FALSE;
}

export const translateTextObject = async (
    obj: any,
    languageCodes: string[] = config.languagesCode, // ['ur', 'ro-ur', 'te', 'hi', 'bn', 'ml', 'kn', 'ta', 'fr', 'ms', 'es', 'tr', 'id'],
    fieldsToExclude: string[] = []
): Promise<TranslatedResult[]> => {
    const translations: TranslatedResult[] = [];

    // Helper function to recursively traverse the object
    const traverseAndTranslate = async (input: any, languageCode: string): Promise<any> => {
        if (Array.isArray(input)) {
            return Promise.all(input.map(item => traverseAndTranslate(item, languageCode)));
        }

        if (typeof input === 'object' && input !== null) {
            const translatedObj: any = {};

            for (const [key, value] of Object.entries(input)) {
                if (fieldsToExclude.includes(key)) {
                    translatedObj[key] = value;
                    continue;
                }

                if (typeof value === 'string') {

                    // Skip translation if the string is empty
                    if (value.trim() === '') {
                        translatedObj[key] = value;
                        continue;
                    }
                    if (value == 'TRUE' || value == 'FALSE') {
                        translatedObj[key] = getTranslation(value, languageCode);
                        continue;
                    }
                    try {
                        const [translatedText] = await translate.translate(value, languageCode);
                        translatedObj[key] = translatedText;
                    } catch (error) {
                        console.error(`Error translating "${value}" to ${languageCode}:`, error);
                        translatedObj[key] = value;
                    }
                } else {
                    translatedObj[key] = await traverseAndTranslate(value, languageCode);
                }
            }

            return translatedObj;
        }

        return input;
    };

    for (const languageCode of languageCodes) {
        const translatedContent = await traverseAndTranslate(obj, languageCode);
        translations.push({
            languageCode,
            ...translatedContent,
        });
    }

    return translations;
};
