class MonitorRepository {
    async findRecentCalls(limit) {
        throw new Error('Method not implemented');
    }
}

class GetRecentCallsUseCase {
    constructor(monitorRepository) {
        this.monitorRepository = monitorRepository;
    }

    async execute(limit = 10) {
        return await this.monitorRepository.findRecentCalls(limit);
    }
}

module.exports = { MonitorRepository, GetRecentCallsUseCase };
