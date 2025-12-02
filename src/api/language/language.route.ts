import express, { Router } from 'express';
import { languageController } from './language.controller';
import auth from '../../common/middleware/auth';
import { validateDeleteLanguage, validateCreateLanguage, validateGetLanguageByID, validateUpdateLanguage } from './language.validation';
import validator from '../../common/utils/validator';

class Language {
    private router: Router;
    constructor() {
        this.router = express.Router();
    }
    private initializeRoute(): void {
        this.router.post('/', auth(['ADMIN']), validateCreateLanguage, validator, languageController.createLanguage);  // Create language
        this.router.get('/', auth(['USER', 'ADMIN','REVIEWER']), languageController.getAllLanguages);  // Get all languages
        this.router.get('/select-box', auth(['USER', 'ADMIN', 'REVIEWER']), languageController.getAllLanguagesForSelectBox);  // Get all languages
        this.router.get('/:id', auth(['USER', 'ADMIN']), validateGetLanguageByID, validator, languageController.getLanguageById);  // Get language by ID
        this.router.put('/:id', auth(['ADMIN']), validateUpdateLanguage, validator, languageController.updateLanguage);  // Update language by ID
        this.router.delete('/:id', auth(['ADMIN']), validateDeleteLanguage, validator, languageController.softDeleteLanguage);  // Soft delete by ID
        // router.delete('/:id', languageController.permanentlyDeleteLanguage);  // Permanent delete by ID
    }

    public getRoutes(): Router {
        this.initializeRoute();
        return this.router;
    }
}

export default new Language().getRoutes();