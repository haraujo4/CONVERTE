import { PrismaClient } from '@prisma/client';
import { GifRepository } from '../../../domain/gif/GifDomain.js';

const prisma = new PrismaClient();

export default class PrismaGifRepository extends GifRepository {
    async create(gif) {
        return await prisma.gif.create({
            data: {
                filename: gif.filename,
                path: gif.path,
                url: gif.url,
                uploaderId: gif.uploaderId
            },
            include: { uploader: { select: { name: true } } }
        });
    }
    async findAll() {
        return await prisma.gif.findMany({
            orderBy: { createdAt: 'desc' },
            include: { uploader: { select: { name: true } } }
        });
    }
}
