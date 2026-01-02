import { GetDashboardMetricsUseCase } from '../../../application/analytics/GetDashboardMetricsUseCase.js';
import PrismaAnalyticsRepository from '../../database/repositories/PrismaAnalyticsRepository.js';

const analyticsRepository = new PrismaAnalyticsRepository();
const getDashboardMetricsUseCase = new GetDashboardMetricsUseCase(analyticsRepository);

export const getDashboardStats = async (req, res) => {
    try {
        const stats = await getDashboardMetricsUseCase.execute(req.query);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
