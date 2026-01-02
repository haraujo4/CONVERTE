export default class Appointment {
    constructor({ id, date, code, status, leadId, sellerId, calledAt, calledBy, lead, seller, caller, createdAt, updatedAt }) {
        this.id = id;
        this.date = new Date(date);
        this.code = code;
        this.status = status || 'AGENDADO';
        this.leadId = leadId;
        this.sellerId = sellerId;
        this.calledAt = calledAt ? new Date(calledAt) : null;
        this.calledBy = calledBy;
        this.lead = lead;
        this.seller = seller;
        this.caller = caller;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    static generateCode(userName, date) {
        const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        const d = new Date(date);
        const dateStr = d.toISOString().split('T')[0].replace(/-/g, '');
        const random = Math.floor(Math.random() * 90 + 10);
        return `${initials}-${dateStr}-${random}`;
    }

    call(callerId) {
        this.calledAt = new Date();
        this.calledBy = callerId;
    }
}
