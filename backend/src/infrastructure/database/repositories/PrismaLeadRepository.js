import { PrismaClient } from '@prisma/client';
import LeadRepository from '../../../domain/lead/LeadRepository.js';

const prisma = new PrismaClient();

export default class PrismaLeadRepository extends LeadRepository {
    async create(lead) {
        return await prisma.lead.create({
            data: {
                name: lead.name,
                email: lead.email,
                phone: lead.phone,
                status: lead.status || 'NOVO',
                origin: lead.source || 'Manual',
                type: lead.type || 'NOVO',
                operatorId: lead.operatorId ? parseInt(lead.operatorId) : undefined
            }
        });
    }

    async update(id, data) {
        return await prisma.lead.update({
            where: { id },
            data
        });
    }

    async findByEmail(email) {
        return await prisma.lead.findFirst({
            where: { email }
        });
    }

    async findAll() {
        return await prisma.lead.findMany({
            orderBy: { createdAt: 'desc' }
        });
    }
}
