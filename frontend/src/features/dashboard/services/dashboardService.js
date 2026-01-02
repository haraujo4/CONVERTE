
const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const dashboardService = {
    getStats: async (params) => {
        const query = new URLSearchParams(params).toString();
        const response = await fetch(`${API_URL}/dashboard?${query}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch dashboard stats');
        return await response.json();
    }
};
