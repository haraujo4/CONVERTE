import { PrismaClient } from '@prisma/client';
import { AdminRepository } from '../../../domain/admin/AdminDomain.js';

const prisma = new PrismaClient();

export default class PrismaAdminRepository extends AdminRepository {
    async findAllOrigins() {
        return await prisma.leadOrigin.findMany({ orderBy: { name: 'asc' } });
    }
    async findOriginById(id) {
        return await prisma.leadOrigin.findUnique({ where: { id: parseInt(id) } });
    }
    async createOrigin(origin) {
        return await prisma.leadOrigin.create({ data: { name: origin.name, active: origin.active } });
    }
    async updateOrigin(origin) {
        return await prisma.leadOrigin.update({
            where: { id: parseInt(origin.id) },
            data: { name: origin.name, active: origin.active }
        });
    }
    async findAllTypes() {
        return await prisma.leadType.findMany({ orderBy: { name: 'asc' } });
    }
    async findTypeById(id) {
        return await prisma.leadType.findUnique({ where: { id: parseInt(id) } });
    }
    async createType(type) {
        return await prisma.leadType.create({ data: { name: type.name, active: type.active } });
    }
    async updateType(type) {
        return await prisma.leadType.update({
            where: { id: parseInt(type.id) },
            data: { name: type.name, active: type.active }
        });
    }
}
