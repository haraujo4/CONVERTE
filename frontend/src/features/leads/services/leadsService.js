
const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const leadsService = {
    getLeads: async () => {
        const response = await fetch(`${API_URL}/leads`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch leads');
        return await response.json();
    },

    createLead: async (leadData) => {
        const response = await fetch(`${API_URL}/leads`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(leadData)
        });
        if (!response.ok) throw new Error('Failed to create lead');
        return await response.json();
    },

    enrollLead: async (id, enrollData) => {
        const response = await fetch(`${API_URL}/leads/${id}/enroll`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(enrollData)
        });
        if (!response.ok) throw new Error('Failed to enroll lead');
        return await response.json();
    }
};

export const userService = {
    getUsers: async () => {
        const response = await fetch(`${API_URL}/users`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch users');
        return await response.json();
    }
};

export const adminService = {
    getOrigins: async () => {
        const response = await fetch(`${API_URL}/admin/origins`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch origins');
        return await response.json();
    }
};
