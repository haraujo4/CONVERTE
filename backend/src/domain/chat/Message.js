export default class Message {
    constructor(id, content, senderId, senderName, senderType, timestamp) {
        this.id = id;
        this.content = content;
        this.senderId = senderId;
        this.senderName = senderName;
        this.senderType = senderType;
        this.timestamp = timestamp;
    }
}
