import {
    CreateInteractionUseCase,
    GetInteractionsUseCase
} from '../../../application/interaction/InteractionUseCases.js';
import PrismaInteractionRepository from '../../database/repositories/PrismaInteractionRepository.js';

const interactionRepository = new PrismaInteractionRepository();
const createInteractionUseCase = new CreateInteractionUseCase(interactionRepository);
const getInteractionsUseCase = new GetInteractionsUseCase(interactionRepository);

export const createInteraction = async (req, res) => {
    try {
        const interaction = await createInteractionUseCase.execute({
            ...req.body,
            userId: req.user.id
        });
        res.status(201).json(interaction);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getInteractions = async (req, res) => {
    try {
        const { leadId } = req.params;
        const interactions = await getInteractionsUseCase.execute(leadId);
        res.json(interactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
