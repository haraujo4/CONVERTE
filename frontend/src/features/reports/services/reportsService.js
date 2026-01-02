
const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const reportsService = {
    getUsers: async () => {
        const response = await fetch(`${API_URL}/users`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch users');
        return await response.json();
    },

    getLeadsReport: async (filters) => {
        const query = new URLSearchParams(filters).toString();
        const response = await fetch(`${API_URL}/reports/leads?${query}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch report');
        return await response.json();
    }
};
