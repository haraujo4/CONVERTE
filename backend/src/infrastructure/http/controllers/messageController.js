import { SendMessageUseCase, GetMessagesUseCase } from '../../../application/chat/ChatUseCases.js';
import PrismaMessageRepository from '../../database/repositories/PrismaMessageRepository.js';
import { MinioStorageService } from '../../storage/MinioStorageService.js';

const messageRepository = new PrismaMessageRepository();
const sendMessageUseCase = new SendMessageUseCase(messageRepository);
const getMessagesUseCase = new GetMessagesUseCase(messageRepository);

export const getMessages = async (req, res) => {
    try {
        const messages = await getMessagesUseCase.execute();
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const sendMessage = async (req, res) => {
    try {
        // Handle file upload if present
        let fileData = {};
        if (req.file) {
            const { originalname, mimetype, buffer } = req.file;
            const filename = `chat/${Date.now()}-${originalname}`;
            const publicUrl = await MinioStorageService.uploadFile(buffer, filename, mimetype);

            fileData = {
                fileUrl: publicUrl,
                fileName: originalname,
                fileType: mimetype
            };
        }

        const messageData = {
            content: req.body.content || (req.file ? 'Sent a file' : ''),
            senderId: req.user.id,
            senderName: req.user.name,
            senderType: req.user.role,
            ...fileData
        };

        const savedMessage = await sendMessageUseCase.execute(messageData);

        const io = req.app.get('io');
        if (io) {
            io.emit('receive_message', savedMessage);
        }

        res.status(201).json(savedMessage);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
