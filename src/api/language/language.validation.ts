import { body, param } from "express-validator";

const validateCreateLanguage = [
    body("code")
        .notEmpty()
        .withMessage("Language code is required.")
        .isString()
        .withMessage("Language code must be a string."),
    body("name")
        .notEmpty()
        .withMessage("Language name is required.")
        .isString()
        .withMessage("Language name must be a string."),
    body("nativeName")
        .notEmpty()
        .withMessage("Native name is required.")
        .isString()
        .withMessage("Native name must be a string."),
    body("readingDirection")
        .optional()
        .isIn(["LTR", "RTL"])
        .withMessage("Reading direction must be either 'LTR' or 'RTL'."),
];

const validateGetLanguageByID = [
    param("id")
        .notEmpty()
        .withMessage("ID cannot be empty")
        .isMongoId()
        .withMessage("ID must be a valid MongoDB ObjectId"),
]

const validateUpdateLanguage = [
    param("id")
        .notEmpty()
        .withMessage("id cannot be empty")
        .isMongoId()
        .withMessage("id should be a valid Mongo Object Id"),
    body("code")
        .optional()
        .isString()
        .withMessage("Language code must be a string."),

    body("name")
        .optional()
        .isString()
        .withMessage("Language name must be a string."),

    body("nativeName")
        .optional()
        .isString()
        .withMessage("Native name must be a string."),

    body("readingDirection")
        .optional()
        .isIn(["LTR", "RTL"])
        .withMessage("Reading direction must be either 'LTR' or 'RTL'.")
];


const validateDeleteLanguage = [
    param("id")
        .notEmpty()
        .withMessage("ID cannot be empty")
        .isMongoId()
        .withMessage("ID must be a valid MongoDB ObjectId"),
]


export {
    validateCreateLanguage,
    validateGetLanguageByID,
    validateUpdateLanguage,
    validateDeleteLanguage
}