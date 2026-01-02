export class LeadOrigin {
    constructor({ id, name, active }) {
        this.id = id;
        this.name = name;
        this.active = active;
    }
}

export class LeadType {
    constructor({ id, name, active }) {
        this.id = id;
        this.name = name;
        this.active = active;
    }
}

export class AdminRepository {
    // Origins
    async findAllOrigins() { throw new Error('Method not implemented'); }
    async findOriginById(id) { throw new Error('Method not implemented'); }
    async createOrigin(origin) { throw new Error('Method not implemented'); }
    async updateOrigin(origin) { throw new Error('Method not implemented'); }

    // Types
    async findAllTypes() { throw new Error('Method not implemented'); }
    async findTypeById(id) { throw new Error('Method not implemented'); }
    async createType(type) { throw new Error('Method not implemented'); }
    async updateType(type) { throw new Error('Method not implemented'); }
}
