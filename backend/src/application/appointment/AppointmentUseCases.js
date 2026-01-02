import Appointment from '../../domain/appointment/Appointment.js';
import Interaction from '../../domain/interaction/Interaction.js';

export class CreateAppointmentUseCase {
    constructor(appointmentRepository, interactionRepository) {
        this.appointmentRepository = appointmentRepository;
        this.interactionRepository = interactionRepository;
    }

    async execute({ leadId, date, time, userName, notes, userId }) {
        const appointmentDate = new Date(date);
        const code = Appointment.generateCode(userName, appointmentDate);

        const appointment = new Appointment({
            date: appointmentDate,
            code,
            status: 'AGENDADO',
            leadId,
            sellerId: null
        });

        const createdAppointment = await this.appointmentRepository.create(appointment);

        // If notes provided, create interaction
        if (notes && this.interactionRepository) {
            const interaction = new Interaction({
                leadId: leadId,
                userId: userId || 1, // Fallback if no userId
                type: 'NOTES',
                content: `Agendamento criado: ${notes}`
            });
            await this.interactionRepository.create(interaction);
        }

        return createdAppointment;
    }
}

export class GetAppointmentsUseCase {
    constructor(appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    async execute(filters) {
        return await this.appointmentRepository.findMany(filters);
    }
}

export class CallAppointmentUseCase {
    constructor(appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    async execute(id, callerId) {
        const appointmentData = await this.appointmentRepository.findById(id);
        if (!appointmentData) throw new Error('Appointment not found');

        const appointment = new Appointment(appointmentData);
        appointment.call(callerId);

        return await this.appointmentRepository.update(appointment);
    }
}

export class UpdateAppointmentUseCase {
    constructor(appointmentRepository, interactionRepository) {
        this.appointmentRepository = appointmentRepository;
        this.interactionRepository = interactionRepository;
    }

    async execute(id, { status, sellerId, userId }) {
        const appointmentData = await this.appointmentRepository.findById(id);
        if (!appointmentData) throw new Error('Appointment not found');

        const appointment = new Appointment(appointmentData);

        if (status) appointment.status = status;
        if (sellerId) appointment.sellerId = sellerId;

        const updatedAppointment = await this.appointmentRepository.update(appointment);

        if (status && this.interactionRepository) {
            const statusLabels = {
                'AGENDADO': 'Agendado',
                'CONFIRMADO': 'Confirmado (Chegou)',
                'CANCELADO': 'Cancelado',
                'REALIZADO': 'Em Atendimento',
                'FINALIZADO': 'Finalizado'
            };

            const interaction = new Interaction({
                leadId: appointment.leadId,
                userId: userId,
                type: 'STATUS_CHANGE',
                content: `Status do agendamento alterado para: ${statusLabels[status] || status}\nCódigo: ${appointment.code}\nHorário: ${new Date(appointment.date).toLocaleString('pt-BR')}`
            });

            await this.interactionRepository.create(interaction);
        }

        return updatedAppointment;
    }
}

export class GetAppointmentByCodeUseCase {
    constructor(appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    async execute(code) {
        return await this.appointmentRepository.findByCode(code);
    }
}
