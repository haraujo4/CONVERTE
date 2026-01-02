import { CreateLeadUseCase, ListLeadsUseCase, EnrollLeadUseCase } from '../../../application/lead/LeadUseCases.js';
import PrismaLeadRepository from '../../database/repositories/PrismaLeadRepository.js';
import PrismaInteractionRepository from '../../database/repositories/PrismaInteractionRepository.js';

const leadRepository = new PrismaLeadRepository();
const interactionRepository = new PrismaInteractionRepository();
const createLeadUseCase = new CreateLeadUseCase(leadRepository, interactionRepository);
const listLeadsUseCase = new ListLeadsUseCase(leadRepository);
const enrollLeadUseCase = new EnrollLeadUseCase(leadRepository, interactionRepository);

export const createLead = async (req, res) => {
    try {
        const lead = await createLeadUseCase.execute({
            ...req.body,
            userId: req.user ? req.user.id : 1
        });

        const io = req.app.get('io');
        if (io) {
            io.emit('new_lead', lead);
        }

        res.status(201).json(lead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getLeads = async (req, res) => {
    try {
        const leads = await listLeadsUseCase.execute();
        res.json(leads);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const enrollLead = async (req, res) => {
    try {
        const { id } = req.params;
        const enrollmentData = req.body;
        const userId = req.user ? req.user.id : 1; // Fallback or strict

        const updatedLead = await enrollLeadUseCase.execute(parseInt(id), enrollmentData, userId);
        res.json(updatedLead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
