import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, Smile, Image, Plus, Loader, Globe } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';
import { useSocket } from "../../../context/SocketContext";
import '../ChatModule.css'; // Keep referencing the css
import { chatService } from '../services/chatService';

const ChatPage = () => {
    // Context Values
    const {
        socket,
        onlineUsers,
        unreadCounts,
        messages,
        markAsRead,
        sendMessage
    } = useSocket() || {};
    // Fallback empty object if context is missing (though it shouldn't be)

    const [message, setMessage] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showGifPicker, setShowGifPicker] = useState(false);
    // eslint-disable-next-line no-unused-vars
    const [gifSearch, setGifSearch] = useState(''); // kept for future search implementation
    const [gifs, setGifs] = useState([]);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);
    const bottomRef = useRef(null);
    const [currentUser, setCurrentUser] = useState({});
    const [activeChat, setActiveChat] = useState(null); // null = Global

    useEffect(() => {
        // Get user info synchronously (just for display/local logic if needed)
        try {
            const stored = localStorage.getItem('user_info');
            if (stored && stored !== "undefined") {
                setCurrentUser(JSON.parse(stored));
            }
        } catch (e) {
            console.error("Error parsing user info", e);
        }
    }, []);

    // Scroll to bottom when messages change or chat changes
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, activeChat]);

    // Mark as read when opening a private chat
    useEffect(() => {
        if (activeChat && markAsRead) {
            markAsRead(activeChat.id);
        }
    }, [activeChat, messages]); // Also run when new messages arrive while chat is open

    const handleSend = (e, gifUrl = null) => {
        if (e) e.preventDefault();
        const content = gifUrl || message.trim();
        if (!content || !sendMessage) return;

        const msgData = {
            senderId: currentUser.id,
            senderName: currentUser.name || 'Me',
            recipientId: activeChat?.id || null, // null = Global
            content: content,
            timestamp: new Date().toISOString()
        };

        sendMessage(msgData);
        setMessage('');
        setShowGifPicker(false);
    };

    const onEmojiClick = (emojiData) => {
        setMessage(prev => prev + emojiData.emoji);
        setShowEmojiPicker(false);
    };

    // Helper: Generate color from string
    const stringToColor = (str) => {
        if (!str) return '#ccc';
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        return '#' + '00000'.substring(0, 6 - c.length) + c;
    };

    // Helper: Get initials
    const getInitials = (name) => {
        if (!name) return '?';
        const parts = name.split(' ');
        if (parts.length === 1) return parts[0].substring(0, 1).toUpperCase();
        return (parts[0].substring(0, 1) + parts[parts.length - 1].substring(0, 1)).toUpperCase();
    };

    const fetchGifs = async () => {
        try {
            // Using service instead of direct fetch
            // Verify if searchGifs handles empty query correctly (it does in my implementation)
            const data = await chatService.searchGifs('');
            setGifs(data);
        } catch (error) {
            console.error('Failed to fetch GIFs:', error);
        }
    };

    const handleUploadGif = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const newGif = await chatService.uploadGif(file);
            setGifs(prev => [newGif, ...prev]);
        } catch (error) {
            console.error('Failed to upload GIF:', error);
        } finally {
            setUploading(false);
        }
    };

    useEffect(() => {
        if (showGifPicker) {
            fetchGifs();
        }
    }, [showGifPicker]);

    // Safe access to messages
    const safeMessages = messages || [];
    const safeOnlineUsers = onlineUsers || [];

    const filteredMessages = safeMessages.filter(msg => {
        if (!activeChat) {
            // Global Chat: Show messages with NO recipientId (or specifically marked global)
            return !msg.recipientId;
        } else {
            // Private Chat: Show messages between me and activeChat user
            const isFromThem = msg.senderId === activeChat.id && msg.recipientId === currentUser.id;
            const isFromMeToThem = msg.senderId === currentUser.id && msg.recipientId === activeChat.id;
            return isFromThem || isFromMeToThem;
        }
    });

    return (
        <div className="chat-container">
            <div className="sidebar-users">
                <div className="section-title" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', color: 'gray' }}>CANAIS & USUÁRIOS ({safeOnlineUsers.filter(u => u.id !== currentUser.id).length})</div>

                <div className="users-list">
                    {/* Global Chat Item */}
                    <div
                        className={`user-item ${activeChat === null ? 'active' : ''}`}
                        onClick={() => setActiveChat(null)}
                    >
                        <div className="avatar" style={{ background: 'var(--brand-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Globe size={14} color="white" />
                        </div>
                        <div className="user-info">
                            <span className="name">Chat Global</span>
                            <span className="role">Todos os usuários</span>
                        </div>
                        {unreadCounts && unreadCounts['global'] > 0 && (
                            <div className="user-badge">{unreadCounts['global']}</div>
                        )}
                    </div>

                    {safeOnlineUsers.filter(u => u.id !== currentUser.id).map((u, i) => (
                        <div
                            key={i}
                            className={`user-item ${activeChat?.id === u.id ? 'active' : ''}`}
                            onClick={() => setActiveChat(u)}
                        >
                            <div className="avatar">
                                <UserIcon size={14} />
                            </div>
                            <div className="user-info">
                                <span className="name">{u.name}</span>
                                <span className="role">{u.role}</span>
                            </div>
                            <div className="status-indicator online"></div>

                            {/* Unread Badge for specific user */}
                            {unreadCounts && unreadCounts[u.id] > 0 && (
                                <div className="user-badge">{unreadCounts[u.id]}</div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="chat-area">
                <div className="chat-header" style={{ padding: '0.8rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    {activeChat ? (
                        <>
                            <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.9rem' }}>
                                {activeChat.avatar || activeChat.senderAvatar ? (
                                    <img
                                        src={
                                            (activeChat.avatar || activeChat.senderAvatar).startsWith('http')
                                                ? (activeChat.avatar || activeChat.senderAvatar)
                                                : `http://localhost:3000${activeChat.avatar || activeChat.senderAvatar}`
                                        }
                                        alt={activeChat.name}
                                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    activeChat.name?.charAt(0).toUpperCase()
                                )}
                            </div>
                            <div>
                                <strong style={{ display: 'block', lineHeight: '1.2' }}>{activeChat.name}</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
                                    {activeChat.role || 'Usuário'}
                                </span>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="avatar" style={{ width: '32px', height: '32px', background: 'var(--brand-gradient)' }}>
                                <Globe size={18} color="white" />
                            </div>
                            <div>
                                <strong style={{ display: 'block', lineHeight: '1.2' }}>Chat Global</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
                                    Todos os usuários
                                </span>
                            </div>
                        </>
                    )}
                </div>

                <div className="messages-list">
                    {filteredMessages.length === 0 && (
                        <div className="empty-chat">
                            {activeChat ? 'Nenhuma mensagem aqui.' : 'Inicie uma conversa global...'}
                        </div>
                    )}
                    {filteredMessages.map((msg, idx) => {
                        const isMe = msg.senderName === (currentUser.name || 'Me') || msg.senderId === currentUser.id;
                        return (
                            <div key={idx} className={`message-row ${isMe ? 'mine' : 'theirs'}`}>
                                {!isMe && (
                                    <div
                                        className="msg-avatar"
                                        style={{ backgroundColor: !msg.senderAvatar ? stringToColor(msg.senderName) : 'transparent' }}
                                        title={msg.senderName}
                                    >
                                        {msg.senderAvatar ? (
                                            <img
                                                src={msg.senderAvatar.startsWith('http') ? msg.senderAvatar : `http://localhost:3000${msg.senderAvatar}`}
                                                alt={msg.senderName}
                                                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            getInitials(msg.senderName)
                                        )}
                                    </div>
                                )}
                                <div className={`message-bubble ${isMe ? 'mine' : 'theirs'}`}>
                                    {!isMe && activeChat === null && <div className="msg-sender">{msg.senderName}</div>}
                                    <div className="msg-content">
                                        {msg.content.startsWith('http') && (/\.(gif|png|jpg|jpeg|webp)$/i.test(msg.content) || msg.content.includes('/uploads/gifs/')) ? (
                                            <img src={msg.content} alt="Sticker" className="chat-gif" />
                                        ) : (
                                            msg.content
                                        )}
                                    </div>
                                    <div className="msg-time">{new Date(msg.createdAt || msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={bottomRef} />
                </div>

                <form className="input-area" onSubmit={handleSend}>
                    <button type="button" className="emoji-btn" onClick={() => { setShowEmojiPicker(!showEmojiPicker); setShowGifPicker(false); }}>
                        <Smile size={20} />
                    </button>
                    <button type="button" className="gif-btn" onClick={() => { setShowGifPicker(!showGifPicker); setShowEmojiPicker(false); }}>
                        <Image size={20} />
                    </button>
                    <input
                        type="text"
                        placeholder={`Enviar para ${activeChat ? activeChat.name : 'todos'}...`}
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                    />
                    <button type="submit">
                        <Send size={18} />
                    </button>

                </form>

                {/* Emoji Picker */}
                {showEmojiPicker && (
                    <div className="emoji-picker-container">
                        <EmojiPicker onEmojiClick={onEmojiClick} theme="dark" width={300} height={400} />
                    </div>
                )}

                {/* GIF Picker */}
                {showGifPicker && (
                    <div className="gif-picker-container">
                        <div className="gif-header">
                            <input
                                type="text"
                                className="gif-search"
                                placeholder="Minhas Figurinhas..."
                                readOnly
                                value="GIFs e Figurinhas"
                                style={{ cursor: 'default' }}
                            />
                            <button
                                className="upload-btn"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                            >
                                {uploading ? <Loader className="spin" size={16} /> : <Plus size={16} />}
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                accept="image/gif,image/png,image/jpeg,image/webp"
                                onChange={handleUploadGif}
                            />
                        </div>

                        <div className="gif-grid">
                            {gifs.map((gif, idx) => (
                                <img
                                    key={idx}
                                    src={gif.url.startsWith('http') ? gif.url : `http://localhost:3000${gif.url}`}
                                    alt="GIF"
                                    className="gif-item"
                                    onClick={() => handleSend(null, gif.url.startsWith('http') ? gif.url : `http://localhost:3000${gif.url}`)}
                                />
                            ))}
                            {gifs.length === 0 && (
                                <div style={{ color: 'gray', textAlign: 'center', marginTop: '20px', fontSize: '0.8rem' }}>
                                    Nenhuma figurinha salva.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>


        </div>
    );
};

export default ChatPage;
