

export const auditDcumentModel = {
    createdByUserId: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
    updatedByUserId: { type: String, default: null },
    updatedAt: { type: Date, default: Date.now },
    deletedByUserId: { type: String, default: null },
    deletedAt: { type: Date, default: null },
    status: {
        type: String,
        enum: ['0', '1', '2'],
        default: '1'
    },
    isDeleted: { type: Boolean, default: false }
};

export const auditLocalizationModel = {
    languageCode: { type: String, required: true },
    contentSource: {
        type: String,
        enum: ['HUMAN', 'MACHINE'],
        default: 'MACHINE'
    },
    isReviewed: { type: Boolean, default: false },
    reviewerId: { type: String, default: null },
    reviewedAt: { type: Date, default: Date.now },
   
}