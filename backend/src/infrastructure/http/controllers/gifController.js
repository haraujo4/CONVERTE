import { UploadGifUseCase, ListGifsUseCase } from '../../../domain/gif/GifDomain.js';
import PrismaGifRepository from '../../database/repositories/PrismaGifRepository.js';
import { MinioStorageService } from '../../storage/MinioStorageService.js';

const gifRepository = new PrismaGifRepository();
const uploadGifUseCase = new UploadGifUseCase(gifRepository);
const listGifsUseCase = new ListGifsUseCase(gifRepository);

export const uploadGif = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { originalname, mimetype, buffer } = req.file;
        const filename = `gifs/${Date.now()}-${originalname}`;

        const fileUrl = await MinioStorageService.uploadFile(buffer, filename, mimetype);

        const gif = await uploadGifUseCase.execute({
            filename: originalname,
            path: fileUrl, // using URL as path now
            url: fileUrl,
            uploaderId: req.user.id
        });
        res.status(201).json(gif);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to upload GIF' });
    }
};

export const getGifs = async (req, res) => {
    try {
        const gifs = await listGifsUseCase.execute();
        res.json(gifs);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch GIFs' });
    }
};
