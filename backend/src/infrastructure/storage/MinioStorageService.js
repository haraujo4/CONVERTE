import * as Minio from 'minio';

const minioClient = new Minio.Client({
    endPoint: process.env.MINIO_ENDPOINT || 'minio',
    port: parseInt(process.env.MINIO_PORT || '9000'),
    useSSL: false,
    accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
    secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin'
});

const BUCKET_NAME = process.env.MINIO_BUCKET || 'chat-files';

export class MinioStorageService {
    static async initialize() {
        try {
            console.log(`Connecting to MinIO at ${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}...`);
            const exists = await minioClient.bucketExists(BUCKET_NAME);
            if (!exists) {
                console.log(`Bucket ${BUCKET_NAME} not found. Creating...`);
                await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');

                const policy = {
                    Version: "2012-10-17",
                    Statement: [
                        {
                            Effect: "Allow",
                            Principal: { AWS: ["*"] },
                            Action: ["s3:GetObject"],
                            Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`]
                        }
                    ]
                };
                await minioClient.setBucketPolicy(BUCKET_NAME, JSON.stringify(policy));
                console.log(`Bucket ${BUCKET_NAME} created and policy set.`);
            } else {
                console.log(`Bucket ${BUCKET_NAME} already exists.`);
            }
        } catch (error) {
            console.error('Failed to initialize MinIO:', error);
            // Don't crash app, but log error
        }
    }

    static async uploadFile(fileBuffer, fileName, mimeType) {
        try {
            // Ensure bucket exists (just in case init failed or new bucket)
            await this.initialize();

            await minioClient.putObject(BUCKET_NAME, fileName, fileBuffer, fileBuffer.length, {
                'Content-Type': mimeType
            });

            // Return the public URL logic
            // Since we are inside docker network 'minio' but browser is localhost
            return `http://localhost:9000/${BUCKET_NAME}/${fileName}`;

        } catch (error) {
            console.error('Error uploading to MinIO:', error);
            throw error;
        }
    }
}
