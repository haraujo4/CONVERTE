import React, { useState, useEffect } from 'react';
import { Plus, Search, X, FileText, User as UserIcon, GraduationCap, Calendar } from 'lucide-react';
import Timeline from '../../../shared/components/Timeline';
import { toast } from 'react-toastify';
import '../LeadsModule.css'; // Keep referencing the css in parent dir or move it later
import { leadsService, userService, adminService } from '../services/leadsService';
import { agendaService } from '../../agenda/services/agendaService';

const LeadsPage = () => {
    const [leads, setLeads] = useState([]);
    const [users, setUsers] = useState([]);
    const [origins, setOrigins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Get signed in user for permissions
    const currentUser = JSON.parse(localStorage.getItem('user_info') || '{}');
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [scheduleData, setScheduleData] = useState({ date: '', time: '', observation: '' });

    // Enrollment & Schedule Modals
    const [showEnrollModal, setShowEnrollModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    const [selectedLead, setSelectedLead] = useState(null);
    const [activeTab, setActiveTab] = useState('info');

    // Filters
    const [searchTerm, setSearchTerm] = useState('');

    // Create Lead Form State
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        origin: 'Site',
        type: 'NOVO',
        observation: '',
        operatorId: ''
    });

    // Enrollment Form State
    const [enrollData, setEnrollData] = useState({
        contractValue: '',
        firstPaymentDate: '',
        studentCode: '',
        classId: '',
        classStartDate: '',
        matriculationDate: new Date().toISOString().split('T')[0],
        sellerId: '',
        observation: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [leadsData, usersData, originsData] = await Promise.all([
                leadsService.getLeads(),
                userService.getUsers(),
                adminService.getOrigins()
            ]);
            setLeads(leadsData);
            setUsers(usersData);
            setOrigins(originsData);
        } catch (error) {
            console.error("Failed to fetch data", error);
            // toast.error("Erro ao carregar dados"); // Optional: don't spam toasts
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateLead = async (e) => {
        e.preventDefault();
        try {
            await leadsService.createLead({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                source: formData.origin,
                status: 'AGUARDANDO',
                operatorId: formData.operatorId || undefined,
                observation: formData.observation
            });

            toast.success("Lead criado com sucesso!");
            setShowModal(false);
            setFormData({ name: '', phone: '', email: '', origin: 'Site', type: 'NOVO', observation: '', operatorId: '' });

            // Refresh leads
            const updatedLeads = await leadsService.getLeads();
            setLeads(updatedLeads);

        } catch (error) {
            toast.error("Erro ao criar lead");
        }
    };

    const confirmEnrollment = async () => {
        try {
            await leadsService.enrollLead(selectedLead.id, enrollData);

            toast.success("Matrícula confirmada com sucesso!");
            setShowConfirmModal(false);
            setShowEnrollModal(false);

            // Refresh leads
            const updatedLeads = await leadsService.getLeads();
            setLeads(updatedLeads);

        } catch (error) {
            console.error(error);
            toast.error("Erro ao realizar matrícula: " + error.message);
        }
    };

    const handleSchedule = async (e) => {
        e.preventDefault();
        try {
            const dateTime = new Date(`${scheduleData.date}T${scheduleData.time}`);

            // Create appointment
            await agendaService.createAppointment({
                leadId: selectedLead.id,
                date: dateTime,
                notes: scheduleData.observation,
                status: 'AGENDADO'
            });

            // Update local state to reflect change - Optimistic update or refresh
            // For now, let's just toast and close. The Agenda page will show it.
            // But we can also update the local leads list if we want to show 'agendado' badge immediately
            setLeads(leads.map(lead =>
                lead.id === selectedLead.id
                    ? { ...lead, status: 'AGENDADO' }
                    : lead
            ));

            toast.success("Agendamento criado com sucesso!");
            setShowScheduleModal(false);
            setScheduleData({ date: '', time: '', observation: '' });
        } catch (error) {
            console.error(error);
            toast.error("Erro ao agendar: " + (error.message || "Erro desconhecido"));
        }
    };

    const filteredLeads = leads.filter(l =>
        l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (l.email && l.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="module-container">
            <div className="toolbar">
                <div className="search-bar">
                    <Search size={18} color="var(--text-secondary)" />
                    <input
                        placeholder="Buscar leads..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} />
                    Novo Lead
                </button>
            </div>

            <div className="data-table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Contato</th>
                            <th>Status</th>
                            <th>Origem</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLeads.map(lead => (
                            <tr key={lead.id}>
                                <td>
                                    <div style={{ fontWeight: 500 }}>{lead.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{lead.type || 'Novo'}</div>
                                </td>
                                <td>
                                    <div>{lead.email}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{lead.phone}</div>
                                </td>
                                <td>
                                    <span className={`badge ${lead.status === 'MATRICULADO' ? 'matriculado' : (lead.status === 'AGUARDANDO' ? 'aguardando' : 'nao_matriculado')}`}>
                                        {lead.status}
                                    </span>
                                </td>
                                <td>{lead.source || lead.origin}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button className="action-btn" title="Detalhes" onClick={() => { setSelectedLead(lead); setShowDetailsModal(true); }}>
                                            <FileText size={16} />
                                        </button>
                                        <button
                                            className="action-btn"
                                            title="Matricular"
                                            disabled={currentUser.role === 'TELEMARKETING' || lead.status === 'MATRICULADO'}
                                            style={{ opacity: (currentUser.role === 'TELEMARKETING' || lead.status === 'MATRICULADO') ? 0.3 : 1, cursor: (currentUser.role === 'TELEMARKETING' || lead.status === 'MATRICULADO') ? 'not-allowed' : 'pointer' }}
                                            onClick={() => { setSelectedLead(lead); setShowEnrollModal(true); }}
                                        >
                                            <GraduationCap size={16} />
                                        </button>
                                        <button
                                            className="action-btn"
                                            title="Agendar"
                                            disabled={lead.status === 'MATRICULADO'}
                                            style={{ opacity: lead.status === 'MATRICULADO' ? 0.3 : 1, cursor: lead.status === 'MATRICULADO' ? 'not-allowed' : 'pointer' }}
                                            onClick={() => { setSelectedLead(lead); setShowScheduleModal(true); }}
                                        >
                                            <Calendar size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredLeads.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    {loading ? 'Carregando...' : 'Nenhum lead encontrado.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Lead Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>Novo Lead</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateLead}>
                            <div className="form-group">
                                <label>Nome Completo</label>
                                <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Email</label>
                                    <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Telefone</label>
                                    <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Consultor (Opcional)</label>
                                    <select value={formData.operatorId} onChange={e => setFormData({ ...formData, operatorId: e.target.value })}>
                                        <option value="">Selecione...</option>
                                        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Origem</label>
                                    <select value={formData.origin} onChange={e => setFormData({ ...formData, origin: e.target.value })}>
                                        <option value="Site">Site</option>
                                        <option value="Instagram">Instagram</option>
                                        <option value="Google">Google</option>
                                        <option value="Indicação">Indicação</option>
                                        {origins.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Observação (Opcional)</label>
                                <textarea
                                    value={formData.observation}
                                    onChange={e => setFormData({ ...formData, observation: e.target.value })}
                                    style={{ width: '100%', background: '#0B1220', border: '1px solid var(--border-color)', color: 'white', padding: '0.5rem', borderRadius: '6px', minHeight: '60px' }}
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">Salvar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Enroll Modal */}
            {showEnrollModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>Realizar Matrícula</h3>
                            <button className="close-btn" onClick={() => setShowEnrollModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); setShowConfirmModal(true); }}>
                            <div className="form-group">
                                <label>Código Aluno</label>
                                <input required value={enrollData.studentCode} onChange={e => setEnrollData({ ...enrollData, studentCode: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Valor Contrato (R$)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={enrollData.contractValue}
                                    onChange={e => setEnrollData({ ...enrollData, contractValue: e.target.value })}
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="form-group">
                                <label>Data 1ª Parcela</label>
                                <input
                                    type="date"
                                    required
                                    value={enrollData.firstPaymentDate}
                                    onChange={e => setEnrollData({ ...enrollData, firstPaymentDate: e.target.value })}
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Turma</label>
                                    <input
                                        required
                                        value={enrollData.classId}
                                        onChange={e => setEnrollData({ ...enrollData, classId: e.target.value })}
                                        placeholder="Ex: Turma A"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Data Início</label>
                                    <input
                                        type="date"
                                        required
                                        value={enrollData.classStartDate}
                                        onChange={e => setEnrollData({ ...enrollData, classStartDate: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Vendedor</label>
                                <select
                                    required
                                    value={enrollData.sellerId}
                                    onChange={e => setEnrollData({ ...enrollData, sellerId: e.target.value })}
                                >
                                    <option value="">Selecione...</option>
                                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Observações</label>
                                <textarea
                                    value={enrollData.observation}
                                    onChange={e => setEnrollData({ ...enrollData, observation: e.target.value })}
                                    style={{ width: '100%', background: '#0B1220', border: '1px solid var(--border-color)', color: 'white', padding: '0.5rem', borderRadius: '6px', minHeight: '60px' }}
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowEnrollModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">Continuar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirm Modal */}
            {showConfirmModal && (
                <div className="modal-overlay">
                    <div className="modal" style={{ width: '500px' }}>
                        <div className="modal-header">
                            <h3>Confirmar Matrícula</h3>
                            <button className="close-btn" onClick={() => setShowConfirmModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="confirmation-content">
                            <p>Confira os dados antes de finalizar:</p>
                            <ul style={{ listStyle: 'none', marginTop: '1rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                                <li><strong>Aluno:</strong> {selectedLead?.name}</li>
                                <li><strong>Matrícula:</strong> {enrollData.studentCode}</li>
                                <li><strong>Turma:</strong> {enrollData.classId}</li>
                                <li><strong>Valor:</strong> R$ {enrollData.contractValue}</li>
                                <li><strong>1ª Parcela:</strong> {enrollData.firstPaymentDate ? new Date(enrollData.firstPaymentDate).toLocaleDateString() : '-'}</li>
                                <li><strong>Início:</strong> {enrollData.classStartDate ? new Date(enrollData.classStartDate).toLocaleDateString() : '-'}</li>
                            </ul>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => {
                                setShowConfirmModal(false);
                                setShowEnrollModal(true); // Back to edit
                            }}>Corrigir</button>
                            <button className="btn-primary" onClick={confirmEnrollment} style={{ background: 'var(--color-success)' }}>
                                Finalizar Matrícula
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Details/Timeline Modal */}
            {showDetailsModal && selectedLead && (
                <div className="modal-overlay">
                    <div className="modal" style={{ width: '700px', height: '600px', display: 'flex', flexDirection: 'column' }}>
                        <div className="modal-header">
                            <div>
                                <h3>{selectedLead.name}</h3>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{selectedLead.email} • {selectedLead.phone}</span>
                            </div>
                            <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="tabs">
                            <button className={`tab ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>Informações</button>
                            <button className={`tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>Histórico</button>
                        </div>

                        <div className="modal-content" style={{ flex: 1, overflow: 'hidden', padding: activeTab === 'history' ? '0' : '1rem' }}>
                            {activeTab === 'info' && (
                                <div className="lead-info">
                                    <div className="info-group">
                                        <label>Cadastrado Por</label>
                                        <div className="value">
                                            <UserIcon size={14} style={{ marginRight: 6 }} />
                                            {selectedLead.operator?.name || 'Sistema / Desconhecido'}
                                        </div>
                                    </div>
                                    <div className="info-row">
                                        <div className="info-group">
                                            <label>Status</label>
                                            <span className={`badge ${selectedLead.status === 'MATRICULADO' ? 'matriculado' : 'aguardando'}`}>{selectedLead.status}</span>
                                        </div>
                                        <div className="info-group">
                                            <label>Tipo</label>
                                            <div className="value">{selectedLead.type || 'Novo'}</div>
                                        </div>
                                    </div>
                                    <div className="info-group">
                                        <label>Origem</label>
                                        <div className="value">{selectedLead.source || selectedLead.origin}</div>
                                    </div>
                                    <div className="info-group">
                                        <label>Observações</label>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '4px' }}>
                                            {selectedLead.observation || 'Nenhuma observação.'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'history' && (
                                <Timeline leadId={selectedLead.id} />
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Schedule Modal */}
            {showScheduleModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>Agendar Atendimento</h3>
                            <button className="close-btn" onClick={() => setShowScheduleModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSchedule}>
                            <div className="form-group">
                                <label>Lead</label>
                                <input disabled value={selectedLead?.name} style={{ opacity: 0.7 }} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Data</label>
                                    <input required type="date" value={scheduleData.date} onChange={e => setScheduleData({ ...scheduleData, date: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Horário</label>
                                    <input required type="time" value={scheduleData.time} onChange={e => setScheduleData({ ...scheduleData, time: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Observação (Opcional)</label>
                                <input value={scheduleData.observation} onChange={e => setScheduleData({ ...scheduleData, observation: e.target.value })} placeholder="Motivo ou Detalhes" />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowScheduleModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">Agendar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeadsPage;
