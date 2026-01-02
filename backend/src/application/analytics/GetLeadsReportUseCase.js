export class GetLeadsReportUseCase {
    constructor(analyticsRepository) {
        this.analyticsRepository = analyticsRepository;
    }

    async execute(filters) {
        return await this.analyticsRepository.getLeadsReport(filters);
    }
}
