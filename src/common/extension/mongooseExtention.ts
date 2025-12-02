import { Schema, Document, Model } from 'mongoose';
import { IAuditDocument } from '../auditDocument/auditDocument.interface';

// Define the interface for documents that support soft deletion
interface SoftDeleteDocument extends IAuditDocument {
    softDelete: (userId: string, callback?: (err: any) => void) => void;
    restore: (callback?: (err: any) => void) => void;
}

// Define the interface for models that support soft deletion
export interface SoftDeleteModel<T extends Document> extends Model<T> {
    softDeleteById(id: string, userId: string): Promise<T | null>;
    restoreById(id: string): Promise<T | null>;
}
export function softDeletePlugin(schema: Schema): void {
    // Add soft delete fields to the schema
    schema.add({
        deletedAt: { type: Date },
        deletedByUserId: { type: String },
        isDeleted: { type: Boolean, default: false }
    });

    // Instance Method: Soft Delete the document
    schema.methods.softDelete = function (userId: string, callback?: (err: any) => void) {
        // console.log(userId);

        this.deletedByUserId = userId;
        this.deletedAt = new Date();

        this.isDeleted = true;
        return this.save(callback);
    };

    // Instance Method: Restore the soft-deleted document
    schema.methods.restore = function (callback?: (err: any) => void) {
        this.isDeleted = false;
        return this.save(callback);
    };

    // Static Method: Soft Delete a document by its ID
    schema.statics.softDeleteById = async function (id: string, userId: string): Promise<SoftDeleteDocument | null> {
        try {
            const doc = await this.findById(id);
            if (!doc) {
                throw new Error('Document not found');
            }
            console.log(userId);

            doc.isDeleted = true;
            doc.deletedByUserId = userId;
            doc.deletedAt = new Date();

            return await doc.save();
        } catch (error: any) {
            throw new Error(`Soft delete failed: ${error.message}`);
        }
    };

    // Static Method: Restore a soft-deleted document by its ID
    schema.statics.restoreById = async function (id: string): Promise<SoftDeleteDocument | null> {
        try {
            const doc = await this.findById(id);
            if (!doc) {
                throw new Error('Document not found');
            }
            doc.isDeleted = false;
            return await doc.save();
        } catch (error: any) {
            throw new Error(`Restore failed: ${error.message}`);
        }
    };

    // Query Middleware to exclude soft-deleted documents by default
    const excludeSoftDeleted = function (this: any, next: (err?: any) => void) {
        this.where({ isDeleted: { $ne: true } });
        next();
    };

    schema.pre('find', excludeSoftDeleted);
    schema.pre('findOne', excludeSoftDeleted);
    schema.pre('countDocuments', excludeSoftDeleted);
    schema.pre('findOneAndUpdate', excludeSoftDeleted);
    schema.pre('findOneAndDelete', excludeSoftDeleted);
    schema.pre('updateOne', excludeSoftDeleted); // Corrected to use 'updateOne'
    schema.pre('updateMany', excludeSoftDeleted); // Added 'updateMany' as a replacement for 'update'
}
