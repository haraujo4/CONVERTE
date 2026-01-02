import {
    CreateAppointmentUseCase,
    GetAppointmentsUseCase,
    UpdateAppointmentUseCase,
    CallAppointmentUseCase,
    GetAppointmentByCodeUseCase
} from '../../../application/appointment/AppointmentUseCases.js';
import PrismaAppointmentRepository from '../../database/repositories/PrismaAppointmentRepository.js';
import PrismaInteractionRepository from '../../database/repositories/PrismaInteractionRepository.js';

// Dependency Injection
const appointmentRepository = new PrismaAppointmentRepository();
const interactionRepository = new PrismaInteractionRepository();

const createAppointmentUseCase = new CreateAppointmentUseCase(appointmentRepository, interactionRepository);
const getAppointmentsUseCase = new GetAppointmentsUseCase(appointmentRepository);
const updateAppointmentUseCase = new UpdateAppointmentUseCase(appointmentRepository, interactionRepository);
const callAppointmentUseCase = new CallAppointmentUseCase(appointmentRepository);
const getAppointmentByCodeUseCase = new GetAppointmentByCodeUseCase(appointmentRepository);

export const createAppointment = async (req, res) => {
    try {
        const appointment = await createAppointmentUseCase.execute({
            ...req.body,
            userName: req.user.name,
            userId: req.user.id
        });
        res.status(201).json(appointment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getAppointments = async (req, res) => {
    try {
        const appointments = await getAppointmentsUseCase.execute(req.query);
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const appointment = await updateAppointmentUseCase.execute(id, {
            ...req.body,
            userId: req.user.id
        });
        res.json(appointment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const callAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const appointment = await callAppointmentUseCase.execute(id, req.user.id);

        const io = req.app.get('io');
        if (io) {
            io.emit('appointment:called', appointment);
        }

        res.json(appointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAppointmentByCode = async (req, res) => {
    try {
        const { code } = req.params;
        const appointment = await getAppointmentByCodeUseCase.execute(code);
        if (appointment) {
            res.json(appointment);
        } else {
            res.status(404).json({ message: 'Appointment not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
