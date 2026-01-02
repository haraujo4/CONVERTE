
const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const chatService = {
    getUsers: async () => {
        const response = await fetch(`${API_URL}/users`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch users');
        return await response.json();
    },

    getMessages: async (contactId) => {
        const response = await fetch(`${API_URL}/chat/messages/${contactId}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch messages');
        return await response.json();
    },

    getGlobalMessages: async () => {
        const response = await fetch(`${API_URL}/chat/global`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch global messages');
        return await response.json();
    },

    searchGifs: async (query) => {
        const url = query
            ? `${API_URL}/gifs/search?q=${encodeURIComponent(query)}`
            : `${API_URL}/gifs`;

        const response = await fetch(url, {
            headers: getHeaders()
        });

        if (!response.ok) throw new Error('Failed to fetch gifs');
        return await response.json();
    },

    uploadGif: async (file) => {
        const formData = new FormData();
        formData.append('gif', file);

        const response = await fetch(`${API_URL}/gifs`, {
            method: 'POST',
            headers: {
                // Content-Type is set automatically for FormData
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
            },
            body: formData
        });

        if (!response.ok) throw new Error('Failed to upload GIF');
        return await response.json();
    }
};
