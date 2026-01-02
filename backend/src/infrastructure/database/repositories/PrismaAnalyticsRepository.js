import { PrismaClient } from '@prisma/client';
import { AnalyticsRepository } from '../../../domain/analytics/AnalyticsDomain.js';

const prisma = new PrismaClient();

export default class PrismaAnalyticsRepository extends AnalyticsRepository {
    async getDashboardMetrics(startDate, endDate) {
        // Build date filter
        const dateFilter = {};
        if (startDate && endDate) {
            dateFilter.createdAt = {
                gte: new Date(startDate),
                lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
            };
        }

        const leadWhere = dateFilter ? dateFilter : {};

        const appointmentWhere = {};
        if (startDate && endDate) {
            appointmentWhere.date = {
                gte: new Date(startDate),
                lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
            };
        }

        const statsTotalLeads = await prisma.lead.count({ where: leadWhere });
        const statsTotalAppointments = await prisma.appointment.count({ where: appointmentWhere });

        const matriculatedLeads = await prisma.lead.count({
            where: { status: 'MATRICULADO', ...leadWhere }
        });

        const startToday = new Date();
        startToday.setHours(0, 0, 0, 0);
        const endToday = new Date();
        endToday.setHours(23, 59, 59, 999);

        const appointmentsToday = await prisma.appointment.count({
            where: { date: { gte: startToday, lte: endToday } }
        });

        const appointmentsByStatus = await prisma.appointment.groupBy({
            by: ['status'],
            where: appointmentWhere,
            _count: { status: true }
        });

        const leadsByStatus = await prisma.lead.groupBy({
            by: ['status'],
            where: leadWhere,
            _count: { status: true }
        });

        const leadsByType = await prisma.lead.groupBy({
            by: ['type'],
            where: leadWhere,
            _count: { type: true }
        });

        const financial = await prisma.lead.aggregate({
            _sum: { contractValue: true },
            where: { status: 'MATRICULADO', ...leadWhere }
        });

        const leadsByOperator = await prisma.lead.groupBy({
            by: ['operatorId'],
            where: leadWhere,
            _count: { id: true }
        });

        const operatorIds = leadsByOperator.map(item => item.operatorId).filter(id => id);
        const operators = await prisma.user.findMany({
            where: { id: { in: operatorIds } },
            select: { id: true, name: true }
        });

        const leadsByOperatorWithNames = leadsByOperator.map(item => ({
            operatorId: item.operatorId,
            operatorName: operators.find(op => op.id === item.operatorId)?.name || 'Desconhecido',
            count: item._count.id
        }));

        const enrollmentsBySeller = await prisma.lead.groupBy({
            by: ['sellerId'],
            where: { status: 'MATRICULADO', ...leadWhere },
            _count: { id: true }
        });

        const sellerIds = enrollmentsBySeller.map(item => item.sellerId).filter(id => id);
        const sellers = await prisma.user.findMany({
            where: { id: { in: sellerIds } },
            select: { id: true, name: true }
        });

        const enrollmentsBySellerWithNames = enrollmentsBySeller.map(item => ({
            sellerId: item.sellerId,
            sellerName: sellers.find(s => s.id === item.sellerId)?.name || 'Não atribuído',
            count: item._count.id
        }));

        return {
            overview: {
                totalLeads: statsTotalLeads,
                totalAppointments: statsTotalAppointments,
                matriculatedLeads,
                conversionRate: statsTotalLeads > 0 ? (matriculatedLeads / statsTotalLeads * 100).toFixed(2) : 0,
                appointmentsToday,
                totalRevenue: financial._sum.contractValue || 0
            },
            appointmentsByStatus,
            leadsByType,
            leadsByStatus,
            leadsByOperator: leadsByOperatorWithNames,
            enrollmentsBySeller: enrollmentsBySellerWithNames
        };
    }

    async getLeadsReport(filters) {
        const { startDate, endDate, status, type, operatorId } = filters;
        const where = {};
        if (startDate && endDate) {
            where.createdAt = {
                gte: new Date(startDate),
                lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
            };
        }
        if (status) where.status = status;
        if (type) where.type = type;
        if (operatorId) where.operatorId = parseInt(operatorId);

        const leads = await prisma.lead.findMany({
            where,
            include: {
                operator: { select: { name: true } },
                seller: { select: { name: true } },
                appointments: { orderBy: { date: 'desc' } },
                _count: { select: { interactions: true, appointments: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        const reportData = [];
        leads.forEach(lead => {
            const baseData = {
                id: lead.id,
                data_cadastro: lead.createdAt,
                nome: lead.name,
                email: lead.email || '-',
                telefone: lead.phone,
                origem: lead.origin || '-',
                tipo: lead.type,
                lead_status: lead.status,
                status: lead.status, // Legacy support
                atendente: lead.operator?.name || 'Sistema',
                vendedor: lead.seller?.name || '-',
                turma: lead.classId || '-',
                valor_contrato: lead.contractValue || 0,
                data_matricula: lead.matriculationDate,
                qtd_interacoes: lead._count.interactions,
                qtd_agendamentos: lead._count.appointments
            };

            if (lead.appointments && lead.appointments.length > 0) {
                lead.appointments.forEach(appt => {
                    reportData.push({
                        ...baseData,
                        unique_id: `${lead.id}-${appt.id}`,
                        data_agendamento: appt.date,
                        status_agendamento: appt.status
                    });
                });
            } else {
                reportData.push({
                    ...baseData,
                    unique_id: `${lead.id}-noappt`,
                    data_agendamento: null,
                    status_agendamento: '-'
                });
            }
        });
        return reportData;
    }
}
