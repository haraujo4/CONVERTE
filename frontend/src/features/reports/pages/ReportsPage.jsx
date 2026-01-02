import React, { useState, useEffect } from 'react';
import { Download, Filter, FileText } from 'lucide-react';
import { reportsService } from '../services/reportsService';
import './ReportsPage.css';

const ReportsPage = () => {
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);

    const [filters, setFilters] = useState({
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        status: '',
        operatorId: ''
    });

    const fetchUsers = async () => {
        try {
            const data = await reportsService.getUsers();
            setUsers(data);
        } catch (error) {
            console.error(error);
        }
    }

    const fetchReport = async () => {
        setLoading(true);
        try {
            const data = await reportsService.getLeadsReport(filters);
            setReportData(data);
        } catch (error) {
            console.error("Failed to fetch report", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Initial fetch optional, or user triggers it? Let's trigger on mount or filter change.
    // Let's trigger on filter change for live feel.
    useEffect(() => {
        fetchReport();
    }, [filters]);

    const handleExport = () => {
        if (reportData.length === 0) return;

        import('xlsx').then(XLSX => {
            // Data Mapping
            const exportData = reportData.map(row => ({
                'Data Cadastro': new Date(row.data_cadastro).toLocaleDateString(),
                'Data Agendamento': row.data_agendamento ? new Date(row.data_agendamento).toLocaleDateString() : '-',
                'Status Agendamento': row.status_agendamento || '-',
                'Nome': row.nome,
                'Email': row.email,
                'Telefone': row.telefone,
                'Origem': row.origem,
                'Tipo': row.tipo,
                'Status Lead': row.status,
                'Atendente': row.atendente,
                'Vendedor': row.vendedor,
                'Turma': row.turma,
                'Valor Contrato': parseFloat(row.valor_contrato || 0),
                'Data Matrícula': row.data_matricula ? new Date(row.data_matricula).toLocaleDateString() : '-'
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);

            // Column Widths
            const wscols = [
                { wch: 15 }, // Data Cadastro
                { wch: 15 }, // Data Agendamento
                { wch: 15 }, // Status Agendamento
                { wch: 30 }, // Nome
                { wch: 30 }, // Email
                { wch: 15 }, // Telefone
                { wch: 15 }, // Origem
                { wch: 10 }, // Tipo
                { wch: 15 }, // Status Lead
                { wch: 20 }, // Atendente
                { wch: 20 }, // Vendedor
                { wch: 10 }, // Turma
                { wch: 15 }, // Valor Contrato
                { wch: 15 }  // Data Matrícula
            ];
            worksheet['!cols'] = wscols;

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Relatório");

            XLSX.writeFile(workbook, `Relatorio_Geral_${new Date().toISOString().slice(0, 10)}.xlsx`);
        });
    };

    return (
        <div className="reports-container">
            <div className="reports-header">
                <div className="filters">
                    <div className="filter-group">
                        <label>Período</label>
                        <div className="date-inputs">
                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={e => setFilters({ ...filters, startDate: e.target.value })}
                            />
                            <span>até</span>
                            <input
                                type="date"
                                value={filters.endDate}
                                onChange={e => setFilters({ ...filters, endDate: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Status</label>
                        <select
                            value={filters.status}
                            onChange={e => setFilters({ ...filters, status: e.target.value })}
                        >
                            <option value="">Todos</option>
                            <option value="NAO_MATRICULADO">Não Matriculado</option>
                            <option value="EM_ANDAMENTO">Em Andamento</option>
                            <option value="MATRICULADO">Matriculado</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Atendente</label>
                        <select
                            value={filters.operatorId}
                            onChange={e => setFilters({ ...filters, operatorId: e.target.value })}
                        >
                            <option value="">Todos</option>
                            {users.map(u => (
                                <option key={u.id} value={u.id}>{u.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <button className="btn-export" onClick={handleExport} disabled={reportData.length === 0}>
                    <Download size={18} />
                    Exportar Histórico
                </button>
            </div>

            <div className="report-content">
                {loading ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando dados...</div>
                ) : (
                    <div className="table-wrapper">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Cadastro</th>
                                    <th>Agendamento</th>
                                    <th>St. Agend.</th>
                                    <th>Nome</th>
                                    <th>Origem</th>
                                    <th>Status Lead</th>
                                    <th>Atendente</th>
                                    <th>Vendedor</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map(row => (
                                    <tr key={row.unique_id}>
                                        <td>{new Date(row.data_cadastro).toLocaleDateString()}</td>
                                        <td>
                                            {row.data_agendamento
                                                ? new Date(row.data_agendamento).toLocaleDateString()
                                                : <span style={{ color: 'var(--text-secondary)' }}>-</span>
                                            }
                                        </td>
                                        <td>
                                            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>{row.status_agendamento}</span>
                                        </td>
                                        <td>{row.nome}</td>
                                        <td>{row.origem}</td>
                                        <td>
                                            <span className={`status-badge ${row.status.toLowerCase()}`}>{row.status}</span>
                                        </td>
                                        <td>{row.atendente}</td>
                                        <td>{row.vendedor}</td>
                                    </tr>
                                ))}
                                {reportData.length === 0 && (
                                    <tr>
                                        <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>Nenhum dado encontrado para os filtros selecionados.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>


        </div>
    );
};

export default ReportsPage;
