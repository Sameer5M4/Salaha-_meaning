import mongoose from 'mongoose';
import { languageService } from './api/language/language.service'; // Adjust the path as per your folder structure
import { User } from './api/user/user.model';
import bcrypt from 'bcrypt'
import { countryService } from './api/country/country.service';
// MongoDB connection setup
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/superappMainServiceTest');
        console.log('MongoDB connected');
    } catch (error) {
        console.error('Error connecting to MongoDB', error);
        process.exit(1);
    }
};
const insertUserUsers = async () => {
    try {
        const admins = [
            { name: 'Admin', email: 'admin@uq.com', password: 'Admin@#7219', userType: 'ADMIN', languageCode: "en",loginType:'EMAIL' },
            { name: 'Jafar', email: 'jafar@uq.com', password: 'Jafar@#7219', userType: 'ADMIN', languageCode: "en",loginType:'EMAIL' },
            { name: 'Navneet', email: 'navneet@uq.com', password: 'Navneet@#7219', userType: 'ADMIN', languageCode: "en",loginType:'EMAIL' },
            { name: 'Saad', email: 'saad@uq.com', password: 'Saad@#7219', userType: 'ADMIN', languageCode: "en",loginType:'EMAIL' },
            { name: 'Mudassir', email: 'mudassir@uq.com', password: 'Mudassir@#7219', userType: 'ADMIN', languageCode: "en" ,loginType:'EMAIL'}
        ];

        for (const adminData of admins) {
            const existingUser = await User.findOne({ email: adminData.email });
            if (!existingUser) {
                // Generate salt and hash the password
                const salt = await bcrypt.genSalt(10); // 10 is the salt rounds
                const hashedPassword = await bcrypt.hash(adminData.password, salt);

                const newUser = new User({ ...adminData, password: hashedPassword });
                await newUser.save();
                console.log(`User user ${adminData.email} inserted with hashed password.`);
            } else {
                console.log(`User user ${adminData.email} already exists.`);
            }
        }
    } catch (error) {
        console.error('Error inserting admin users:', error);
    }
};

// Function to insert predefined languages
const insertPredefinedLanguages = async () => {
    try {
        const createdByUserId = '670f6897aae474aba20bc7db'; // You can set this to the system or an admin user ID
        const insertedLanguages = await languageService.insertPredefinedLanguages(createdByUserId);
        if (insertedLanguages.length > 0) {
            console.log('Predefined languages inserted:', insertedLanguages.length);
        } else {
            console.log('No new languages to insert');
        }
    } catch (error) {
        console.error('Error inserting predefined languages:', error);
    }
};

const insertCountries = async () => {
    try {
        const createdByUserId = '670f6897aae474aba20bc7db'; // Set this to the system or admin user ID
        const insertedCountries = await countryService.bulkInsertCountries(createdByUserId);
        if (insertedCountries.length > 0) {
            console.log('Countries inserted:', insertedCountries.length);
        } else {
            console.log('No new countries to insert');
        }
    } catch (error) {
        console.error('Error inserting countries:', error);
    }
};

// Seed execution
const runSeed = async () => {
    await connectDB();
    await insertCountries();
    mongoose.connection.close(); // Close the DB connection after seeding
};

runSeed();
