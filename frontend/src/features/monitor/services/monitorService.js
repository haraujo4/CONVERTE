
const API_URL = 'http://localhost:3000/api';

export const monitorService = {
    getRecentCalls: async () => {
        const response = await fetch(`${API_URL}/monitor/recent-calls`);
        if (!response.ok) throw new Error('Failed to fetch recent calls');
        return await response.json();
    }
};
