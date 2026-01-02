import Lead from '../../domain/lead/Lead.js';

export class CreateLeadUseCase {
    constructor(leadRepository, interactionRepository) {
        this.leadRepository = leadRepository;
        this.interactionRepository = interactionRepository;
    }

    async execute({ name, email, phone, status, source, type, operatorId, observation, userId }) {
        if (email) {
            const exists = await this.leadRepository.findByEmail(email);
            if (exists) throw new Error('Lead already exists');
        }

        const lead = new Lead(null, name, email, phone, status, source, type, operatorId, observation);
        const createdLead = await this.leadRepository.create(lead);

        if (observation && this.interactionRepository) {
            const interaction = {
                leadId: createdLead.id,
                userId: userId || 1, // Fallback to system user
                type: 'NOTES',
                content: `Observação Inicial: ${observation}`
            };
            await this.interactionRepository.create(interaction);
        }

        return createdLead;
    }
}

export class ListLeadsUseCase {
    constructor(leadRepository) {
        this.leadRepository = leadRepository;
    }

    async execute() {
        return await this.leadRepository.findAll();
    }
}

export class EnrollLeadUseCase {
    constructor(leadRepository, interactionRepository) {
        this.leadRepository = leadRepository;
        this.interactionRepository = interactionRepository;
    }

    async execute(leadId, enrollmentData, userId) {
        // Debug logs
        console.log('EnrollLeadUseCase executing:', { leadId, enrollmentData });

        const safeFloat = (val) => {
            if (!val) return null;
            const parsed = parseFloat(val);
            return isNaN(parsed) ? null : parsed;
        };

        const safeInt = (val) => {
            if (!val) return null;
            const parsed = parseInt(val, 10);
            return isNaN(parsed) ? null : parsed;
        };

        const safeDate = (val) => {
            if (!val) return null;
            const date = new Date(val);
            return isNaN(date.getTime()) ? null : date;
        };

        // Prepare update data
        const updateData = {
            status: 'MATRICULADO',
            studentCode: enrollmentData.studentCode,
            contractValue: safeFloat(enrollmentData.contractValue),
            firstPaymentDate: safeDate(enrollmentData.firstPaymentDate),
            classId: enrollmentData.classId,
            classStartDate: safeDate(enrollmentData.classStartDate),
            matriculationDate: safeDate(enrollmentData.matriculationDate) || new Date(),
            sellerId: safeInt(enrollmentData.sellerId)
        };

        console.log('EnrollLeadUseCase updateData:', updateData);

        const updatedLead = await this.leadRepository.update(leadId, updateData);

        // Create specific interaction for enrollment
        if (enrollmentData.observation) {
            await this.interactionRepository.create({
                content: `Matrícula: ${enrollmentData.observation}`,
                type: 'NOTES',
                leadId: leadId,
                userId: userId
            });
        }

        await this.interactionRepository.create({
            content: `Aluno matriculado. Código: ${enrollmentData.studentCode}, Turma: ${enrollmentData.classId}, Valor: ${updateData.contractValue}`,
            type: 'system', // or CONTACT
            leadId: leadId,
            userId: userId
        });

        return updatedLead;
    }
}
