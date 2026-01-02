import { PrismaClient } from '@prisma/client';
import UserRepository from '../../../domain/user/UserRepository.js';

const prisma = new PrismaClient();

export default class PrismaUserRepository extends UserRepository {
    async findByEmail(email) {
        return await prisma.user.findUnique({
            where: { email }
        });
    }

    async save(user) {
        return await prisma.user.create({
            data: {
                name: user.name,
                email: user.email,
                password: user.password,
                role: user.role
            }
        });
    }

    async findById(id) {
        return await prisma.user.findUnique({
            where: { id: parseInt(id) }
        });
    }

    async findAll() {
        return await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true, active: true, avatar: true }
        });
    }

    async update(id, data) {
        return await prisma.user.update({
            where: { id: parseInt(id) },
            data
        });
    }
}
