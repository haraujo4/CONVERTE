import { PrismaClient } from '@prisma/client';
import InteractionRepository from '../../../domain/interaction/InteractionRepository.js';

const prisma = new PrismaClient();

export default class PrismaInteractionRepository extends InteractionRepository {
    async create(interaction) {
        return await prisma.interaction.create({
            data: {
                leadId: parseInt(interaction.leadId),
                userId: interaction.userId,
                content: interaction.content,
                type: interaction.type
            },
            include: {
                user: { select: { name: true, role: true } }
            }
        });
    }

    async findByLeadId(leadId) {
        return await prisma.interaction.findMany({
            where: { leadId: parseInt(leadId) },
            include: {
                user: { select: { name: true, role: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
}
