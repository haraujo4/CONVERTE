import React, { useState, useEffect } from 'react';
import { Users, Plus, X, Tag, List } from 'lucide-react';
import { toast } from 'react-toastify';
import { adminService } from '../services/adminService';
import './AdminPage.css';

const AdminPage = ({ user }) => {
    // Check if user is GESTOR
    if (user.role !== 'GESTOR') {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Acesso Negado</h2>
                <p>Apenas gestores podem acessar este módulo.</p>
            </div>
        );
    }

    const [activeTab, setActiveTab] = useState('usuarios');
    const [users, setUsers] = useState([]);
    const [origins, setOrigins] = useState([]);
    const [types, setTypes] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modals
    const [showUserModal, setShowUserModal] = useState(false);
    const [showOriginModal, setShowOriginModal] = useState(false);
    const [showTypeModal, setShowTypeModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    // Form states
    const [userForm, setUserForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'TELEMARKETING'
    });

    const [originName, setOriginName] = useState('');
    const [typeName, setTypeName] = useState('');

    // Fetch data
    useEffect(() => {
        if (activeTab === 'usuarios') fetchUsers();
        if (activeTab === 'origens') fetchOrigins();
        if (activeTab === 'tipos') fetchTypes();
    }, [activeTab]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await adminService.getUsers();
            setUsers(data);
        } catch (error) {
            toast.error('Erro ao carregar usuários');
        } finally {
            setLoading(false);
        }
    };

    const fetchOrigins = async () => {
        setLoading(true);
        try {
            const data = await adminService.getOrigins();
            setOrigins(data);
        } catch (error) {
            toast.error('Erro ao carregar origens');
        } finally {
            setLoading(false);
        }
    };

    const fetchTypes = async () => {
        setLoading(true);
        try {
            const data = await adminService.getTypes();
            setTypes(data);
        } catch (error) {
            toast.error('Erro ao carregar tipos');
        } finally {
            setLoading(false);
        }
    };

    // User operations
    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await adminService.createUser(userForm);
            toast.success('Usuário criado com sucesso!');
            setShowUserModal(false);
            setUserForm({ name: '', email: '', password: '', role: 'TELEMARKETING' });
            fetchUsers();
        } catch (error) {
            toast.error(error.message || 'Erro ao criar usuário');
        }
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        try {
            await adminService.updateUser(editingUser.id, userForm);

            toast.success('Usuário atualizado!');
            setShowUserModal(false);
            setEditingUser(null);
            setUserForm({ name: '', email: '', password: '', role: 'TELEMARKETING' });
            fetchUsers();

        } catch (error) {
            toast.error('Erro ao atualizar usuário');
        }
    };

    const handleToggleUser = async (userId) => {
        try {
            await adminService.toggleUserStatus(userId);
            toast.success('Status atualizado!');
            fetchUsers();
        } catch (error) {
            toast.error('Erro ao atualizar status');
        }
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setUserForm({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role
        });
        setShowUserModal(true);
    };

    // Origin operations
    const handleCreateOrigin = async (e) => {
        e.preventDefault();
        try {
            await adminService.createOrigin(originName);
            toast.success('Origem criada!');
            setShowOriginModal(false);
            setOriginName('');
            fetchOrigins();
        } catch (error) {
            toast.error(error.message || 'Erro ao criar origem');
        }
    };

    const handleToggleOrigin = async (id) => {
        try {
            await adminService.toggleOrigin(id);
            toast.success('Status atualizado!');
            fetchOrigins();
        } catch (error) {
            toast.error('Erro');
        }
    };

    // Type operations
    const handleCreateType = async (e) => {
        e.preventDefault();
        try {
            await adminService.createType(typeName);
            toast.success('Tipo criado!');
            setShowTypeModal(false);
            setTypeName('');
            fetchTypes();
        } catch (error) {
            toast.error(error.message || 'Erro ao criar tipo');
        }
    };

    const handleToggleType = async (id) => {
        try {
            await adminService.toggleType(id);
            toast.success('Status atualizado!');
            fetchTypes();
        } catch (error) {
            toast.error('Erro');
        }
    };

    return (
        <div className="admin-container">
            <div className="admin-header">
                <h2>Administração</h2>
            </div>

            {/* Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'usuarios' ? 'active' : ''}`}
                    onClick={() => setActiveTab('usuarios')}
                >
                    <Users size={18} />
                    Colaboradores
                </button>
                <button
                    className={`tab ${activeTab === 'origens' ? 'active' : ''}`}
                    onClick={() => setActiveTab('origens')}
                >
                    <Tag size={18} />
                    Origens
                </button>
                <button
                    className={`tab ${activeTab === 'tipos' ? 'active' : ''}`}
                    onClick={() => setActiveTab('tipos')}
                >
                    <List size={18} />
                    Tipos
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'usuarios' && (
                    <div className="users-tab">
                        <div className="tab-toolbar">
                            <h3>Colaboradores</h3>
                            <button className="btn-primary" onClick={() => { setEditingUser(null); setUserForm({ name: '', email: '', password: '', role: 'TELEMARKETING' }); setShowUserModal(true); }}>
                                <Plus size={18} />
                                Novo Colaborador
                            </button>
                        </div>

                        {loading ? <div>Carregando...</div> : (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Email</th>
                                        <th>Papel</th>
                                        <th>Status</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id}>
                                            <td>{u.name}</td>
                                            <td>{u.email}</td>
                                            <td>{u.role}</td>
                                            <td>
                                                <span className={`status-badge ${u.active ? 'active' : 'inactive'}`}>
                                                    {u.active ? 'Ativo' : 'Inativo'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button className="btn-sm btn-edit" onClick={() => openEditModal(u)}>Editar</button>
                                                    <button className="btn-sm btn-toggle" onClick={() => handleToggleUser(u.id)}>
                                                        {u.active ? 'Desativar' : 'Ativar'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {activeTab === 'origens' && (
                    <div className="config-tab">
                        <div className="tab-toolbar">
                            <h3>Origens de Lead</h3>
                            <button className="btn-primary" onClick={() => setShowOriginModal(true)}>
                                <Plus size={18} />
                                Adicionar Origem
                            </button>
                        </div>

                        <div className="config-list">
                            {origins.map(o => (
                                <div key={o.id} className={`config-item ${!o.active ? 'inactive' : ''}`}>
                                    <span>{o.name}</span>
                                    <button className="btn-sm btn-toggle" onClick={() => handleToggleOrigin(o.id)}>
                                        {o.active ? 'Desativar' : 'Ativar'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'tipos' && (
                    <div className="config-tab">
                        <div className="tab-toolbar">
                            <h3>Tipos de Lead</h3>
                            <button className="btn-primary" onClick={() => setShowTypeModal(true)}>
                                <Plus size={18} />
                                Adicionar Tipo
                            </button>
                        </div>

                        <div className="config-list">
                            {types.map(t => (
                                <div key={t.id} className={`config-item ${!t.active ? 'inactive' : ''}`}>
                                    <span>{t.name}</span>
                                    <button className="btn-sm btn-toggle" onClick={() => handleToggleType(t.id)}>
                                        {t.active ? 'Desativar' : 'Ativar'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* User Modal */}
            {showUserModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>{editingUser ? 'Editar Colaborador' : 'Novo Colaborador'}</h3>
                            <button className="close-btn" onClick={() => setShowUserModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={editingUser ? handleUpdateUser : handleCreateUser}>
                            <div className="form-group">
                                <label>Nome</label>
                                <input
                                    required
                                    value={userForm.name}
                                    onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    required
                                    value={userForm.email}
                                    onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Senha {editingUser && '(deixe em branco para manter)'}</label>
                                <input
                                    type="password"
                                    required={!editingUser}
                                    value={userForm.password}
                                    onChange={e => setUserForm({ ...userForm, password: e.target.value })}
                                    placeholder={editingUser ? 'Nova senha (opcional)' : ''}
                                />
                            </div>
                            <div className="form-group">
                                <label>Papel</label>
                                <select
                                    value={userForm.role}
                                    onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                                >
                                    <option value="TELEMARKETING">Telemarketing</option>
                                    <option value="RECEPCAO">Recepção</option>
                                    <option value="VENDAS">Vendas</option>
                                    <option value="GESTOR">Gestor</option>
                                </select>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowUserModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">
                                    {editingUser ? 'Atualizar' : 'Criar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Origin Modal */}
            {showOriginModal && (
                <div className="modal-overlay">
                    <div className="modal" style={{ width: '400px' }}>
                        <div className="modal-header">
                            <h3>Adicionar Origem</h3>
                            <button className="close-btn" onClick={() => setShowOriginModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateOrigin}>
                            <div className="form-group">
                                <label>Nome da Origem</label>
                                <input
                                    required
                                    value={originName}
                                    onChange={e => setOriginName(e.target.value)}
                                    placeholder="Ex: LinkedIn"
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowOriginModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">Adicionar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Type Modal */}
            {showTypeModal && (
                <div className="modal-overlay">
                    <div className="modal" style={{ width: '400px' }}>
                        <div className="modal-header">
                            <h3>Adicionar Tipo</h3>
                            <button className="close-btn" onClick={() => setShowTypeModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateType}>
                            <div className="form-group">
                                <label>Nome do Tipo</label>
                                <input
                                    required
                                    value={typeName}
                                    onChange={e => setTypeName(e.target.value)}
                                    placeholder="Ex: URGENTE"
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowTypeModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">Adicionar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}


        </div>
    );
};

export default AdminPage;
