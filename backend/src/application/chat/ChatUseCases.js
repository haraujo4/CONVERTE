import Message from '../../domain/chat/Message.js';

export class SendMessageUseCase {
    constructor(messageRepository) {
        this.messageRepository = messageRepository;
    }

    async execute({ content, senderId, senderName, senderType, fileUrl, fileName, fileType }) {
        const message = new Message(null, content, senderId, senderName, senderType, new Date());

        // Add file properties if they exist
        if (fileUrl) {
            message.fileUrl = fileUrl;
            message.fileName = fileName;
            message.fileType = fileType;
        }

        return await this.messageRepository.save(message);
    }
}

export class GetMessagesUseCase {
    constructor(messageRepository) {
        this.messageRepository = messageRepository;
    }

    async execute() {
        return await this.messageRepository.findAll();
    }
}
