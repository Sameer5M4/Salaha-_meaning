import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import { IImam } from './imam.interface';

const ImamSchema = new Schema<IImam>({
    imamId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    password: { type: String, required: true },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true
});

// Add indexes on required fields
ImamSchema.index({ imamId: 1 });
ImamSchema.index({ isActive: 1 });

// Compound index for common query patterns
ImamSchema.index({ isActive: 1, createdAt: -1 });

ImamSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
    next();
});

ImamSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
};

const Imam = model<IImam>('Imam', ImamSchema);
export default Imam;
