import { Request, Response, NextFunction } from 'express';
import { languageService } from './language.service';
import { ILanguage } from './language.interface';
import response from '../../common/utils/response';

class LanguageController {
    // Create a new language
    async createLanguage(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const languageData = req.body;
            const { userId } = req.body;
            const newLanguage = await languageService.createLanguage(languageData, userId);
            res.status(201).json(
                response('Language created successfully', true, 201, 0, newLanguage)
            );
        } catch (error) {
            next(error);  // Pass the error to the global error handler
        }
    }

    // Get all languages
    async getAllLanguages(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { userType } = req.body;
            const languages = await languageService.getAllLanguages(userType);
            if (!languages) {
                res.status(404).json(
                    response('No languages found', false, 404, 1, null)
                );
                return;
            }
            res.status(200).json(
                response('Languages fetched successfully', true, 200, 0, languages)
            );
        } catch (error) {
            next(error);
        }
    }

    async getAllLanguagesForSelectBox(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { userType } = req.body;
            const languages = await languageService.getAllLanguages(userType,true);
            if (!languages) {
                res.status(404).json(
                    response('No languages found', false, 404, 1, null)
                );
                return;
            }
            res.status(200).json(
                response('Languages fetched successfully', true, 200, 0, languages)
            );
        } catch (error) {
            next(error);
        }
    }

    // Get a language by ID
    async getLanguageById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const { userType } = req.body;

            const language = await languageService.getLanguageById(id, userType);
            if (!language) {
                res.status(404).json(
                    response('Language not found', false, 404, 1, null)
                );
                return;
            }

            res.status(200).json(
                response('Language fetched successfully', true, 200, 0, language)
            );
        } catch (error) {
            next(error);
        }
    }

    // Update a language by ID
    async updateLanguage(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const updatedData: Partial<ILanguage> = req.body;
            const { userId } = req.body;
            // console.log(updatedData);

            const updatedLanguage = await languageService.updateLanguage(id, updatedData, userId);
            if (!updatedLanguage) {
                res.status(404).json(
                    response('Language not found or not updated', false, 404, 1, null)
                );
                return;
            }

            res.status(200).json(
                response('Language updated successfully', true, 200, 0, updatedLanguage)
            );
        } catch (error) {
            next(error);
        }
    }

    // Soft delete a language by ID
    async softDeleteLanguage(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const { userId } = req.body;
            console.log(id);


            const softDeletedLanguage = await languageService.softDeleteLanguage(id, userId);
            if (!softDeletedLanguage) {
                res.status(404).json(
                    response('Language not found ', false, 404, 1, null)
                );
                return;
            }

            res.status(200).json(
                response('Language deleted successfully', true, 200, 0, softDeletedLanguage)
            );
        } catch (error) {
            next(error);
        }
    }

}

// Export the controller instance
export const languageController = new LanguageController();
