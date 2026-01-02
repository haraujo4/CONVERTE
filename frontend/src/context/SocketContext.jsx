import React, { createContext, useState, useEffect, useContext } from 'react';
import io from 'socket.io-client';
import { toast } from 'react-toastify';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children, user }) => {
    const [socket, setSocket] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [unreadCounts, setUnreadCounts] = useState({}); // { senderId: count }
    const [messages, setMessages] = useState([]); // Global message store

    useEffect(() => {
        if (!user) return;

        const newSocket = io('http://localhost:3000');
        setSocket(newSocket);

        // Fetch History
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                if (!token) return;

                const res = await fetch('http://localhost:3000/api/messages', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (res.ok) {
                    const history = await res.json();
                    setMessages(prev => {
                        // Merge history with any new messages that arrived during fetch
                        // Avoid duplicates
                        const existingIds = new Set(prev.map(m => m.id));
                        const uniqueHistory = history.filter(h => !existingIds.has(h.id));
                        return [...uniqueHistory, ...prev];
                    });
                }
            } catch (e) {
                console.error("Failed to fetch chat history", e);
            }
        };

        fetchHistory();

        newSocket.on('connect', () => {
            console.log('Socket Connected');
            newSocket.emit('join', {
                id: user.id,
                name: user.name,
                role: user.role,
                avatar: user.avatar
            });
        });

        newSocket.on('users_online', (users) => {
            setOnlineUsers(users);
        });

        newSocket.on('receive_message', (msg) => {
            setMessages(prev => [...prev, msg]);

            // If I am the sender, don't notify me
            if (msg.senderId === user.id) return;

            // Notification Logic
            // If message has no recipientId, it is GLOBAL
            if (!msg.recipientId) {
                setUnreadCounts(prev => {
                    const current = prev['global'] || 0;
                    return { ...prev, ['global']: current + 1 };
                });
            } else {
                // Private message
                setUnreadCounts(prev => {
                    const current = prev[msg.senderId] || 0;
                    return { ...prev, [msg.senderId]: current + 1 };
                });
            }

            // Toast Notification
            toast.info(`Nova mensagem de ${msg.senderName}: ${msg.content.substring(0, 20)}...`, {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        });

        return () => newSocket.close();
    }, [user]);

    const markAsRead = (senderId) => {
        setUnreadCounts(prev => {
            const newCounts = { ...prev };
            delete newCounts[senderId];
            return newCounts;
        });
    };

    const sendMessage = (msgData) => {
        if (socket) {
            socket.emit('send_message', msgData);
        }
    };

    return (
        <SocketContext.Provider value={{
            socket,
            onlineUsers,
            unreadCounts,
            messages,
            markAsRead,
            sendMessage
        }}>
            {children}
        </SocketContext.Provider>
    );
};
