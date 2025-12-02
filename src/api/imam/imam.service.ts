import Imam from './imam.model';
import { IImamData } from './imam.interface';
import { Document, Types } from 'mongoose';
import auth from '../../common/middleware/auth';
import security from '../../common/utils/security';
import { Masjid } from '../masjid/masjid.model';

class ImamService {
    // Create a new imam
    async createImam(imamData: Omit<IImamData, '_id'>): Promise<IImamData> {
        try {
            const imamCheck = await Imam.find({
                $or: [
                    { imamId: imamData.imamId },
                ]
            });

            if (imamCheck.length > 0) {
                throw new Error('Imam ID already exists');
            }

            // No need to hash password here as it's handled by the pre-save hook
            const imam = new Imam({ ...imamData });
            const savedImam = await imam.save();

            // Convert to a plain object without the password
            const imamObj = this.excludePassword(savedImam.toObject());
            return imamObj;
        } catch (error) {
            throw (error);
        }
    }

    // Helper method to exclude password from imam objects
    private excludePassword(imam: any): IImamData {
        const { password, ...imamWithoutPassword } = imam;
        return imamWithoutPassword as IImamData;
    }

    // Get all imams
    async getAllImams(selectBox: boolean = false): Promise<IImamData[]> {
        try {
            const query = Imam.find();

            if (selectBox) {
                query.select('imamId name masjidId');
                return await query.exec();
            } else {
                const fieldsToSelect = 'imamId name masjidId isActive';
                query.select(fieldsToSelect);
            }

            const imams = await query.exec();
            return imams;
        } catch (error) {
            throw error;
        }
    }

    // Get imam by ID (_id)
    async getImamById(id: string): Promise<IImamData | null> {
        try {
            const query = Imam.findById(id).lean();
            const fieldsToSelect = 'imamId name masjidId isActive';
            query.select(fieldsToSelect);

            const imam = await query.exec();
            return imam as IImamData | null;
        } catch (error) {
            throw error;
        }
    }

    // Get imam by imamId
    async getImamByImamId(imamId: string): Promise<IImamData | null> {
        try {
            const query = Imam.findOne({ imamId }).lean();
            const fieldsToSelect = 'imamId name masjidId isActive';
            query.select(fieldsToSelect);

            const imam = await query.exec();
            return imam as IImamData | null;
        } catch (error) {
            throw error;
        }
    }

    // Get imams by masjidId
    async getImamsByMasjidId(masjidId: string): Promise<IImamData[]> {
        try {
            const where = { masjidId };
            const query = Imam.find(where);
            const fieldsToSelect = 'imamId name masjidId isActive';
            query.select(fieldsToSelect);

            const imams = await query.exec();
            return imams;
        } catch (error) {
            throw error;
        }
    }

    // Update imam by ID
    async updateImam(imamId: string, updatedData: Partial<IImamData>): Promise<IImamData | null> {
        try {
            const check = await Imam.findOne({ imamId }).lean();

            if (!check) {
                throw new Error('Imam not found');
            }


            // For password updates, we need to use save() to trigger the pre-save hook
            if (updatedData.password) {
                const imam = await Imam.findOne({ imamId });
                if (imam) {
                    // Update fields
                    Object.keys(updatedData).forEach(key => {
                        // @ts-ignore (for dynamic property access)
                        imam[key] = updatedData[key];
                    });

                    // Save to trigger pre-save hook for password hashing
                    const savedImam = await imam.save();

                    // Return without password
                    return this.excludePassword(savedImam.toObject());
                }
                return null;
            } else {
                // For non-password updates, we can use findByIdAndUpdate
                const updatedImam = await Imam.findOneAndUpdate(
                    { imamId },
                    { ...updatedData },
                    { new: true, lean: true }
                );

                if (!updatedImam) return null;

                // Return without password
                return this.excludePassword(updatedImam);
            }
        } catch (error) {
            throw error;
        }
    }

    async updateImamIsActive(masjidId: string, isActive: boolean): Promise<Boolean | null> {

        const result = await Imam.updateOne(
            { imamId: masjidId },
            { $set: { isActive, updatedAt: new Date() } }
        );
        return true;
    }
    // Delete imam
    async deleteImam(id: string): Promise<any | null> {
        try {
            const deletedImam = await Imam.deleteOne({ _id: id });
            return deletedImam;
        } catch (error) {
            throw error;
        }
    }

    // Update imam status (active/inactive)
    async updateStatus(imamId: string, isActive: boolean): Promise<IImamData | null> {
        try {
            const check = await Imam.findOne({ imamId }).lean();

            if (!check) {
                throw new Error('Imam not found');
            }

            const updatedImam = await Imam.findOneAndUpdate(
                { imamId },
                { isActive },
                { new: true, lean: true }
            );

            if (!updatedImam) return null;

            // Return without password
            return this.excludePassword(updatedImam);
        } catch (error) {
            throw error;
        }
    }

    // Search imams
    async searchImams(searchTerm: string): Promise<IImamData[]> {
        try {
            const regex = new RegExp(searchTerm, 'i');
            const query = Imam.find({
                $or: [
                    { name: regex },
                    { imamId: regex },
                ]
            });
            const fieldsToSelect = 'imamId name masjidId isActive';
            query.select(fieldsToSelect);

            const imams = await query.exec();
            return imams;
        } catch (error) {
            throw error;
        }
    }

    // Login/authenticate imam
    async loginImam(imamId: string, password: string): Promise<{ imam: IImamData, token?: string }> {
        try {
            const imam = await Imam.findOne({ imamId });
            console.log(imam);

            if (!imam) {
                throw new Error('Invalid credentials');
            }

            if (!imam.isActive) {
                throw new Error('Your premium membership is inactive. Please contact admin to renew your subscription');
            }

            const isMatch = await imam.comparePassword(password);
            if (!isMatch) {
                throw new Error('Invalid credentials');
            }

            const { accessToken } = await security.generateTokens(
                {
                    id: imam._id,
                    masjidId: imam.imamId,
                    userType: "IMAM",
                }
            )

            // Return imam info without password
            const imamWithoutPassword = this.excludePassword(imam.toObject());
            return { imam: imamWithoutPassword, token: accessToken };
        } catch (error) {
            throw error;
        }
    }
    // Compare password (for login)
    async comparePassword(imamId: string, password: string): Promise<IImamData> {
        try {
            const imam = await Imam.findOne({ imamId });

            if (!imam) {
                throw new Error('Invalid credentials');
            }

            const isMatch = await imam.comparePassword(password);

            if (!isMatch) {
                throw new Error('Invalid credentials');
            }

            // Return imam info without password
            return this.excludePassword(imam.toObject());
        } catch (error) {
            throw error;
        }
    }

    // Change password
    async changePassword(imamId: string, newPassword: string): Promise<IImamData | null> {
        try {
            const imam = await Imam.findOne({ imamId });

            if (!imam) {
                throw new Error('Imam not found');
            }

            // Update password and save to trigger pre-save hook
            imam.password = newPassword;
            await imam.save();

            // Return imam info without password
            return this.excludePassword(imam.toObject());
        } catch (error) {
            throw error;
        }
    }
}

export const imamService = new ImamService();   
