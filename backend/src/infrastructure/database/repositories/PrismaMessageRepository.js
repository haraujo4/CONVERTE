import { PrismaClient } from '@prisma/client';
import MessageRepository from '../../../domain/chat/MessageRepository.js';

const prisma = new PrismaClient();

export default class PrismaMessageRepository extends MessageRepository {
    async save(message) {
        return await prisma.message.create({
            data: {
                content: message.content,
                senderId: message.senderId,
                senderName: message.senderName,
                senderType: message.senderType,
                fileUrl: message.fileUrl,
                fileName: message.fileName,
                fileType: message.fileType
            }
        });
    }

    async findAll() {
        return await prisma.message.findMany({
            orderBy: { createdAt: 'asc' },
            include: { sender: true } // Include sender details if we stop saving senderName/Type
        });
    }
}
