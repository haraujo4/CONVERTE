import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Clock, Search, CheckCircle, XCircle, Play } from 'lucide-react';
import { toast } from 'react-toastify';
import './AgendaPage.css';
import { agendaService } from '../services/agendaService';

const AgendaPage = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResult, setSearchResult] = useState(null);

    // Fetch appointments for selected date
    const fetchAppointments = async () => {
        setLoading(true);
        setSearchResult(null); // Clear search when browsing dates
        try {
            const data = await agendaService.getAppointments(selectedDate);
            setAppointments(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!searchResult) {
            fetchAppointments();
        }
    }, [selectedDate]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;

        setLoading(true);
        try {
            // Check if search term is a Code (contains '-')
            if (searchTerm.includes('-')) {
                const results = await agendaService.searchByCode(searchTerm);
                setSearchResult(results);
            } else {
                toast.info('Por favor, utilize o Código do Agendamento (ex: AA-20240101-99). Busca por nome em breve.');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await agendaService.updateStatus(id, newStatus);
            // Refresh list
            if (searchResult) {
                // Update in search result locale
                setSearchResult(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
            } else {
                fetchAppointments();
            }
            toast.success('Status atualizado!');
        } catch (error) {
            toast.error('Erro ao atualizar status');
        }
    };

    const callAppointment = async (id) => {
        try {
            await agendaService.callClient(id);
            toast.success('Cliente chamado no painel!', { icon: '📢' });
            // Also update status to REALIZANDO
            await updateStatus(id, 'REALIZADO');
        } catch (error) {
            toast.error('Erro ao chamar cliente');
        }
    };

    // Calendar Helpers
    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month, 1).getDay();
    };

    const renderCalendarGrid = () => {
        const totalDays = getDaysInMonth(currentDate);
        const startDay = getFirstDayOfMonth(currentDate);
        const days = [];

        // Empty slots for prev month
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="cal-day empty"></div>);
        }

        // Days
        for (let i = 1; i <= totalDays; i++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
            const isSelected = date.toDateString() === selectedDate.toDateString();
            const isToday = date.toDateString() === new Date().toDateString();

            days.push(
                <div
                    key={i}
                    className={`cal-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                    onClick={() => { setSelectedDate(date); setSearchResult(null); }}
                >
                    {i}
                </div>
            );
        }
        return days;
    };

    const changeMonth = (delta) => {
        const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1);
        setCurrentDate(newDate);
    };

    const displayList = searchResult || appointments;
    const isSearching = !!searchResult;

    return (
        <div className="agenda-container">
            <div className="calendar-panel">
                <div className="cal-header">
                    <button onClick={() => changeMonth(-1)}><ChevronLeft size={20} /></button>
                    <span>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                    <button onClick={() => changeMonth(1)}><ChevronRight size={20} /></button>
                </div>
                <div className="cal-weekdays">
                    <div>Dom</div><div>Seg</div><div>Ter</div><div>Qua</div><div>Qui</div><div>Sex</div><div>Sáb</div>
                </div>
                <div className="cal-grid">
                    {renderCalendarGrid()}
                </div>

                <div className="reception-tools">
                    <h4>Recepção</h4>
                    <form className="mini-search" onSubmit={handleSearch}>
                        <input
                            placeholder="Buscar cód. agendamento..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                        <button type="submit"><Search size={14} /></button>
                    </form>
                    {isSearching && <button className="clear-search" onClick={() => { setSearchResult(null); setSearchTerm('') }}>Limpar Busca</button>}
                </div>
            </div>

            <div className="daily-list-panel">
                <div className="daily-header">
                    <h3>
                        {isSearching ? 'Resultado da Busca' : `Agenda de ${selectedDate.toLocaleDateString()}`}
                    </h3>
                    <span className="badge-count">{displayList.length} Visitas</span>
                </div>

                <div className="list-content">
                    {loading ? (
                        <div className="loading">Carregando...</div>
                    ) : displayList.length === 0 ? (
                        <div className="empty-list">Nenhum agendamento encontrado.</div>
                    ) : (
                        displayList.map(apt => (
                            <div key={apt.id} className="appointment-card">
                                <div className="time-col">
                                    <Clock size={16} />
                                    {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <div className="info-col">
                                    <div className="client-name">{apt.lead?.name || 'Cliente'}</div>
                                    <div className="code-display">Cód: {apt.code}</div>
                                    <div className="seller-info">{apt.seller ? `Vendedor: ${apt.seller.name}` : 'Vendedor não atribuído'}</div>
                                </div>
                                <div className="status-col">
                                    <div className={`status-badge ${apt.status.toLowerCase()}`}>{apt.status}</div>
                                    <div className="actions">
                                        {apt.status === 'AGENDADO' && (
                                            <>
                                                <button className="btn-icon confirm" onClick={() => updateStatus(apt.id, 'CONFIRMADO')} title="Confirmar Presença">
                                                    <CheckCircle size={18} />
                                                </button>
                                                <button className="btn-icon cancel" onClick={() => updateStatus(apt.id, 'CANCELADO')} title="Cancelar">
                                                    <XCircle size={18} />
                                                </button>
                                            </>
                                        )}
                                        {apt.status === 'CONFIRMADO' && (
                                            <button className="btn-icon start" onClick={() => callAppointment(apt.id)} title="Iniciar Atendimento">
                                                <Play size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
export default AgendaPage;
