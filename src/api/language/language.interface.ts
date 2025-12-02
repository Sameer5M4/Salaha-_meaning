import { IAuditDocument } from '../../common/auditDocument/auditDocument.interface';


export interface ILanguage extends IAuditDocument {
    languageId: number;
    code: string;
    name: string;          // Name of the language
    nativeName: string;    // Native name of the language
    readingDirection?: 'RTL' | 'LTR';
}