export default class Lead {
    constructor(id, name, email, phone, status, source, type, operatorId, observation) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.status = status;
        this.source = source;
        this.type = type;
        this.operatorId = operatorId;
        this.observation = observation;
    }
}
