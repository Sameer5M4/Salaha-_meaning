import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import s3Client from "../config/s3Config";
import config from "../config/config";

// Function to delete files from an S3 bucket
export default async (fileKeys: string[]): Promise<void> => {

    await Promise.all(
        fileKeys.map(async (fileKey) => {
            try {
                const command = new DeleteObjectCommand({
                    Bucket: config.aws.bucketName,
                    Key: fileKey,
                });
                await s3Client.send(command);
                console.log("File deleted successfully:", fileKey);
            } catch (err) {
                console.error(`Error deleting file: ${fileKey}`, err);
            }
        })
    );
};