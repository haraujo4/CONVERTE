import { GetLeadsReportUseCase } from '../../../application/analytics/GetLeadsReportUseCase.js';
import PrismaAnalyticsRepository from '../../database/repositories/PrismaAnalyticsRepository.js';

const analyticsRepository = new PrismaAnalyticsRepository();
const getLeadsReportUseCase = new GetLeadsReportUseCase(analyticsRepository);

export const getLeadsReport = async (req, res) => {
    try {
        const report = await getLeadsReportUseCase.execute(req.query);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
