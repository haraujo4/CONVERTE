import { LeadOrigin, LeadType } from '../../domain/admin/AdminDomain.js';

export class ManageOriginsUseCase {
    constructor(adminRepository) {
        this.adminRepository = adminRepository;
    }

    async list() {
        return await this.adminRepository.findAllOrigins();
    }

    async create(name) {
        const origin = new LeadOrigin({ name, active: true });
        return await this.adminRepository.createOrigin(origin);
    }

    async update(id, name) {
        const origin = await this.adminRepository.findOriginById(id);
        if (!origin) throw new Error('Origin not found');
        origin.name = name;
        return await this.adminRepository.updateOrigin(origin);
    }

    async toggle(id) {
        const origin = await this.adminRepository.findOriginById(id);
        if (!origin) throw new Error('Origin not found');
        origin.active = !origin.active;
        return await this.adminRepository.updateOrigin(origin);
    }
}

export class ManageTypesUseCase {
    constructor(adminRepository) {
        this.adminRepository = adminRepository;
    }

    async list() {
        return await this.adminRepository.findAllTypes();
    }

    async create(name) {
        const type = new LeadType({ name, active: true });
        return await this.adminRepository.createType(type);
    }

    async update(id, name) {
        const type = await this.adminRepository.findTypeById(id);
        if (!type) throw new Error('Type not found');
        type.name = name;
        return await this.adminRepository.updateType(type);
    }

    async toggle(id) {
        const type = await this.adminRepository.findTypeById(id);
        if (!type) throw new Error('Type not found');
        type.active = !type.active;
        return await this.adminRepository.updateType(type);
    }
}
