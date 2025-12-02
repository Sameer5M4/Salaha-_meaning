// For plain data objects
export interface IImamData {
    imamId: string;
    name: string;
    password: string;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

// For objects with methods (like Mongoose documents)
export interface IImam extends IImamData {
    comparePassword(candidatePassword: string): Promise<boolean>;
}