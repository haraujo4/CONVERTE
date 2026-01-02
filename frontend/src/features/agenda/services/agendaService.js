
const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const agendaService = {
    getAppointments: async (date) => {
        const dateStr = date.toISOString().split('T')[0];
        const response = await fetch(`${API_URL}/appointments?date=${dateStr}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch appointments');
        return await response.json();
    },

    searchByCode: async (code) => {
        const response = await fetch(`${API_URL}/appointments/code/${code}`, {
            headers: getHeaders()
        });
        if (response.ok) {
            const data = await response.json();
            return [data];
        }
        return [];
    },

    updateStatus: async (id, status) => {
        const response = await fetch(`${API_URL}/appointments/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({ status })
        });
        if (!response.ok) throw new Error('Failed to update status');
        return await response.json();
    },

    callClient: async (id) => {
        const response = await fetch(`${API_URL}/appointments/${id}/call`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
            }
        });
        if (!response.ok) throw new Error('Failed to call client');
    },

    createAppointment: async (appointmentData) => {
        const response = await fetch(`${API_URL}/appointments`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(appointmentData)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to create appointment');
        }
        return await response.json();
    }
};
