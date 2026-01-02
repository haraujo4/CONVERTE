import { SendMessageUseCase } from '../../application/chat/ChatUseCases.js';
import PrismaMessageRepository from '../database/repositories/PrismaMessageRepository.js';

class SocketService {
    constructor(io) {
        this.io = io;
        this.sendMessageUseCase = new SendMessageUseCase(new PrismaMessageRepository());
    }

    initialize() {
        this.io.on('connection', (socket) => {
            console.log(`User connected: ${socket.id}`);

            socket.on('join_room', (room) => {
                socket.join(room);
                console.log(`User ${socket.id} joined room ${room}`);
            });

            socket.on('send_message', async (data) => {
                try {
                    const message = await this.sendMessageUseCase.execute(data);

                    // Broadcast to specific room or global
                    if (data.room) {
                        this.io.to(data.room).emit('receive_message', message);
                    } else {
                        this.io.emit('receive_message', message);
                    }
                } catch (error) {
                    console.error('Error sending message:', error);
                    socket.emit('error', { message: 'Failed to send message' });
                }
            });

            socket.on('disconnect', () => {
                console.log('User disconnected');
            });
        });
    }
}

export default SocketService;
