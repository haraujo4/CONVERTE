export default class Interaction {
    constructor({ id, leadId, userId, content, type, createdAt, user }) {
        this.id = id;
        this.leadId = leadId;
        this.userId = userId;
        this.content = content;
        this.type = type || 'NOTE';
        this.createdAt = createdAt;
        this.user = user;
    }
}
