import { PrismaClient } from '@prisma/client';
import AppointmentRepository from '../../../domain/appointment/AppointmentRepository.js';

const prisma = new PrismaClient();

export default class PrismaAppointmentRepository extends AppointmentRepository {
    async create(appointment) {
        return await prisma.appointment.create({
            data: {
                date: appointment.date,
                code: appointment.code,
                status: appointment.status,
                leadId: appointment.leadId,
                sellerId: appointment.sellerId || null
            }
        });
    }

    async findMany(filters) {
        const where = {};
        if (filters.date) {
            const start = new Date(filters.date);
            start.setHours(0, 0, 0, 0);
            const end = new Date(filters.date);
            end.setHours(23, 59, 59, 999);
            where.date = { gte: start, lte: end };
        }
        if (filters.sellerId) {
            where.sellerId = parseInt(filters.sellerId);
        }

        return await prisma.appointment.findMany({
            where,
            include: {
                lead: true,
                seller: { select: { name: true } }
            },
            orderBy: { date: 'asc' }
        });
    }

    async findById(id) {
        return await prisma.appointment.findUnique({
            where: { id: parseInt(id) },
            include: { lead: true }
        });
    }

    async findByCode(code) {
        return await prisma.appointment.findUnique({
            where: { code },
            include: {
                lead: true,
                seller: { select: { name: true } }
            }
        });
    }

    async update(appointment) {
        return await prisma.appointment.update({
            where: { id: parseInt(appointment.id) },
            data: {
                status: appointment.status,
                sellerId: appointment.sellerId,
                calledAt: appointment.calledAt,
                calledBy: appointment.calledBy
            },
            include: {
                lead: { select: { name: true, phone: true } },
                caller: { select: { name: true } }
            }
        });
    }
}
