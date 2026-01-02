export class GetDashboardMetricsUseCase {
    constructor(analyticsRepository) {
        this.analyticsRepository = analyticsRepository;
    }

    async execute({ startDate, endDate }) {
        return await this.analyticsRepository.getDashboardMetrics(startDate, endDate);
    }
}
