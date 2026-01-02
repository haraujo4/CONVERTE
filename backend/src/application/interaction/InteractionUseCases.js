import Interaction from '../../domain/interaction/Interaction.js';

export class CreateInteractionUseCase {
    constructor(interactionRepository) {
        this.interactionRepository = interactionRepository;
    }

    async execute({ leadId, content, type, userId }) {
        const interaction = new Interaction({
            leadId,
            content,
            type: type || 'NOTE',
            userId
        });
        return await this.interactionRepository.create(interaction);
    }
}

export class GetInteractionsUseCase {
    constructor(interactionRepository) {
        this.interactionRepository = interactionRepository;
    }

    async execute(leadId) {
        return await this.interactionRepository.findByLeadId(leadId);
    }
}
