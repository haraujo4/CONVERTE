
const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const adminService = {
    // Users
    getUsers: async () => {
        const response = await fetch(`${API_URL}/users`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Failed to fetch users');
        return await response.json();
    },
    createUser: async (userData) => {
        const response = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(userData)
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to create user');
        }
        return await response.json();
    },
    updateUser: async (id, userData) => {
        const response = await fetch(`${API_URL}/users/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(userData)
        });
        if (!response.ok) throw new Error('Failed to update user');
        return await response.json(); // May be empty depending on backend
    },
    toggleUserStatus: async (id) => {
        const response = await fetch(`${API_URL}/users/${id}/toggle-status`, {
            method: 'PATCH',
            headers: getHeaders()
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to toggle user status');
        }
    },

    // Origins
    getOrigins: async () => {
        const response = await fetch(`${API_URL}/admin/origins`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Failed to fetch origins');
        return await response.json();
    },
    createOrigin: async (name) => {
        const response = await fetch(`${API_URL}/admin/origins`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ name })
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to create origin');
        }
        return await response.json();
    },
    toggleOrigin: async (id) => {
        const response = await fetch(`${API_URL}/admin/origins/${id}/toggle`, {
            method: 'PATCH',
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to toggle origin');
    },

    // Types
    getTypes: async () => {
        const response = await fetch(`${API_URL}/admin/types`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Failed to fetch types');
        return await response.json();
    },
    createType: async (name) => {
        const response = await fetch(`${API_URL}/admin/types`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ name })
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to create type');
        }
        return await response.json();
    },
    toggleType: async (id) => {
        const response = await fetch(`${API_URL}/admin/types/${id}/toggle`, {
            method: 'PATCH',
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to toggle type');
    }
};
