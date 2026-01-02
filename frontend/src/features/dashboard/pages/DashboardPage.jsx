import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, Calendar, DollarSign } from 'lucide-react';
import '../DashboardModule.css'; // Keep referencing the css
import { dashboardService } from '../services/dashboardService';

const DashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    // Date Filter State (Default: Current Month)
    const [dateRange, setDateRange] = useState({
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
    });

    const fetchStats = async () => {
        setLoading(true);
        try {
            const data = await dashboardService.getStats(dateRange);
            setStats(data);
        } catch (error) {
            console.error("Failed to load dashboard", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [dateRange]); // Refetch when dates change

    if (loading) {
        return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Carregando dados...</div>;
    }

    if (!stats) {
        return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Erro ao carregar dados.</div>;
    }

    const { overview, leadsByStatus } = stats;

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="dashboard-container">
            <div className="filter-bar">
                <h3>Visão Geral</h3>
                <div className="date-inputs">
                    <input
                        type="date"
                        value={dateRange.startDate}
                        onChange={e => setDateRange({ ...dateRange, startDate: e.target.value })}
                    />
                    <span style={{ color: 'var(--text-secondary)' }}>até</span>
                    <input
                        type="date"
                        value={dateRange.endDate}
                        onChange={e => setDateRange({ ...dateRange, endDate: e.target.value })}
                    />
                </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="card">
                    <div className="card-header">
                        <span>Total Leads</span>
                        <Users size={18} color="var(--color-primary)" />
                    </div>
                    <div className="card-value">{overview.totalLeads}</div>
                    <div className="card-trend positive">Base Total</div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <span>Matrículas</span>
                        <TrendingUp size={18} color="#10B981" />
                    </div>
                    <div className="card-value">{overview.matriculatedLeads}</div>
                    <div className="card-trend">{overview.conversionRate}% Conversão</div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <span>Visitas Hoje</span>
                        <Calendar size={18} color="#F59E0B" />
                    </div>
                    <div className="card-value">{overview.appointmentsToday}</div>
                    <div className="card-trend">Agendamentos</div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <span>Receita Contratada</span>
                        <DollarSign size={18} color="#3B82F6" />
                    </div>
                    <div className="card-value" style={{ fontSize: '1.5rem' }}>{formatCurrency(overview.totalRevenue)}</div>
                    <div className="card-trend positive">Total acumulado</div>
                </div>
            </div>

            <div className="charts-grid">
                {/* Visual Funnel */}
                <div className="card item-funnel">
                    <h3>Funil de Vendas</h3>
                    <div className="funnel-container">
                        <div className="funnel-step">
                            <div className="funnel-bar" style={{ width: '100%', background: 'rgba(59, 130, 246, 0.2)' }}>
                                <span className="label">Leads Totais</span>
                                <span className="value">{overview.totalLeads}</span>
                            </div>
                        </div>
                        <div className="funnel-step">
                            <div className="funnel-bar" style={{ width: '70%', background: 'rgba(59, 130, 246, 0.4)' }}>
                                <span className="label">Visitas/Agend.</span>
                                <span className="value">{overview.totalAppointments}</span>
                            </div>
                        </div>
                        <div className="funnel-step">
                            <div className="funnel-bar" style={{ width: '40%', background: 'rgba(16, 185, 129, 0.6)' }}>
                                <span className="label">Matrículas</span>
                                <span className="value">{overview.matriculatedLeads}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status Breakdown */}
                <div className="card item-status">
                    <h3>Status dos Leads</h3>
                    <div className="status-list">
                        {leadsByStatus.map((item) => (
                            <div key={item.status} className="status-item">
                                <span className="status-name">{item.status}</span>
                                <div className="status-bar-bg">
                                    <div
                                        className="status-bar-fill"
                                        style={{ width: `${(item._count.status / overview.totalLeads) * 100}%` }}
                                    ></div>
                                </div>
                                <span className="status-count">{item._count.status}</span>
                            </div>
                        ))}
                        {leadsByStatus.length === 0 && <span style={{ color: 'var(--text-secondary)' }}>Sem dados</span>}
                    </div>
                </div>
            </div>

            {/* Performance Metrics */}
            <div className="performance-grid">
                <div className="card">
                    <h3>Atendimentos por Operador</h3>
                    <div className="perf-table">
                        {stats.leadsByOperator && stats.leadsByOperator.length > 0 ? (
                            stats.leadsByOperator.map((item, idx) => (
                                <div key={idx} className="perf-row">
                                    <span className="perf-name">{item.operatorName}</span>
                                    <span className="perf-count">{item.count} leads</span>
                                </div>
                            ))
                        ) : (
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Sem dados</span>
                        )}
                    </div>
                </div>

                <div className="card">
                    <h3>Matrículas por Vendedor</h3>
                    <div className="perf-table">
                        {stats.enrollmentsBySeller && stats.enrollmentsBySeller.length > 0 ? (
                            stats.enrollmentsBySeller.map((item, idx) => (
                                <div key={idx} className="perf-row">
                                    <span className="perf-name">{item.sellerName}</span>
                                    <span className="perf-count">{item.count} matrículas</span>
                                </div>
                            ))
                        ) : (
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Sem dados</span>
                        )}
                    </div>
                </div>
            </div>


        </div>
    );
};

export default DashboardPage;
