import { PrismaClient } from '@prisma/client';
import { MonitorRepository } from '../../../domain/monitor/MonitorDomain.js';

const prisma = new PrismaClient();

export default class PrismaMonitorRepository extends MonitorRepository {
    async findRecentCalls(limit) {
        return await prisma.appointment.findMany({
            where: { calledAt: { not: null } },
            include: {
                lead: { select: { name: true, phone: true } },
                caller: { select: { name: true } }
            },
            orderBy: { calledAt: 'desc' },
            take: limit
        });
    }
}
