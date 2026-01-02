import { GetRecentCallsUseCase } from '../../../domain/monitor/MonitorDomain.js';
import PrismaMonitorRepository from '../../database/repositories/PrismaMonitorRepository.js';

const monitorRepository = new PrismaMonitorRepository();
const getRecentCallsUseCase = new GetRecentCallsUseCase(monitorRepository);

export const getRecentCalls = async (req, res) => {
    try {
        const calls = await getRecentCallsUseCase.execute();
        res.json(calls);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
