import { ILanguage } from './language.interface';
import { Language } from './language.model';
import { Document, Types } from 'mongoose';
import { softDeletePlugin } from '../../common/extension/mongooseExtention';
import { predefinedLanguages } from './language.data';

class LanguageService {
    // Create a new language
    async createLanguage(languageData: Omit<ILanguage, '_id'>, createdByUserId: string): Promise<ILanguage> {
        try {
            const languegeCheck = await Language.find({
                $or: [
                    { languageCode: languageData.code },
                    { name: languageData.name }
                ]
            })
            if (languegeCheck.length > 0) {
                throw new Error('Language code or name already exists');
            }
            // console.log({ ...languageData, createdByUserId });

            const language = new Language({ ...languageData, createdByUserId });
            const savedLanguage = await language.save();
            return savedLanguage;
        } catch (error) {
            throw (error);
        }
    }


    // Get all languages
    async getAllLanguages(
        userType: 'ADMIN' | 'USER',
        selectBox: boolean = false
    ): Promise<ILanguage[]> {
        try {
            const where = userType === 'ADMIN' ? {} : { status: '1' };
            const query = Language.find(where);
            if (selectBox) {
                query.select('name code nativeName');
                return await query.exec();
            }
            if (userType === 'USER') {
                const fieldsToSelect = 'code name nativeName';
                query.select(fieldsToSelect);
            }

            const languages = await query.exec(); // Use exec() to execute the query efficiently

            return languages;
        } catch (error) {
            throw error;
        }
    }

    // Get a language by ID
    async getLanguageById(id: string, userType: 'ADMIN' | 'USER'): Promise<ILanguage | null> {
        try {

            const query = Language.findById(id).lean();
            if (userType === 'USER') {
                const fieldsToSelect = 'code name nativeName readingDirection';
                query.select(fieldsToSelect);
            }

            const language = await query.exec();
            return language as ILanguage | null;
        } catch (error) {
            throw error;
        }
    }

    // Update a language by ID
    async updateLanguage(id: string, updatedData: Partial<ILanguage>, userId: string): Promise<ILanguage | null> {
        try {

            const check = await Language.findById(id).lean();
            if (!check) {
                throw new Error('Language not found');
            }
            const updatedLanguage = await Language.findByIdAndUpdate(id, { ...updatedData, updatedByUserId: userId }, { new: true, lean: true });
            return updatedLanguage as ILanguage | null;
        } catch (error) {
            throw error;
        }
    }

    // Soft delete a language by ID
    async softDeleteLanguage(id: string, deletedByUserId: string): Promise<ILanguage | null> {
        try {
            const updatedLanguage = await Language.softDeleteById(id, deletedByUserId);

            return updatedLanguage as ILanguage | null;
        } catch (error) {
            throw error;
        }
    }


    async insertPredefinedLanguages(createdByUserId: string): Promise<ILanguage[]> {

        try {
            const insertedLanguages: ILanguage[] = [];
            for (const languageData of predefinedLanguages) {
                const existingLanguage = await Language.findOne({
                    $or: [
                        { languageCode: languageData.code },
                        { name: languageData.name }
                    ]
                });

                if (!existingLanguage) {
                    const language = new Language({ ...languageData, createdByUserId });
                    const savedLanguage = await language.save();
                    insertedLanguages.push(savedLanguage);
                }
            }
            return insertedLanguages;
        } catch (error) {
            throw error;
        }
    }

    // Permanently delete a language by ID

}

export const languageService = new LanguageService();
