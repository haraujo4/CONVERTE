import React, { useRef, useState } from 'react';
import { Monitor, Sun, Layout, User, LogOut, Camera, Loader } from 'lucide-react';
import { toast } from 'react-toastify';

const SettingsModule = ({ currentTheme, onThemeChange, user, onLogout, onUserUpdate }) => {
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);

        setUploading(true);
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch('http://localhost:3000/api/users/avatar', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            if (response.ok) {
                const updatedUser = await response.json();
                // Update local storage
                const currentUserInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
                const newUserInfo = { ...currentUserInfo, avatar: updatedUser.avatar };
                localStorage.setItem('user_info', JSON.stringify(newUserInfo));

                // Update global state
                onUserUpdate(newUserInfo);
                toast.success('Foto de perfil atualizada!');
            } else {
                const err = await response.json();
                toast.error(err.message || 'Falha no upload');
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão');
        } finally {
            setUploading(false);
        }
    };
    const themes = [
        { id: 'dark', name: 'Dark Nebula (Padrão)', icon: Monitor, color: '#0B1220' },
        { id: 'light', name: 'Claro Corporativo', icon: Sun, color: '#F3F4F6' },
        { id: 'classic', name: 'Windows Classic', icon: Layout, color: '#3A6EA5' }
    ];

    return (
        <div style={{ padding: '2rem', color: 'var(--text-primary)', height: '100%', overflow: 'auto' }}>

            {/* User Profile Section */}
            <div className="section-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className="avatar-large" onClick={handleAvatarClick} style={{ cursor: 'pointer', position: 'relative' }}>
                            {user?.avatar ? (
                                <img src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:3000${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                            ) : (
                                user?.name?.charAt(0).toUpperCase() || 'U'
                            )}
                            <div className="avatar-overlay">
                                {uploading ? <Loader size={16} className="spin" /> : <Camera size={16} />}
                            </div>
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFileChange}
                        />
                        <div>
                            <h3 style={{ margin: '0 0 4px 0' }}>{user?.name || 'Usuário'}</h3>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                {user?.email || 'email@exemplo.com'} • <span className="badge-role">{user?.role || 'VENDEDOR'}</span>
                            </div>
                        </div>
                    </div>

                    <button className="btn-logout" onClick={onLogout}>
                        <LogOut size={16} />
                        Sair
                    </button>
                </div>
            </div>

            <h3 style={{ marginBottom: '1.5rem', marginTop: '2rem' }}>Aparência e Temas</h3>

            <div className="theme-grid">
                {themes.map(theme => (
                    <button
                        key={theme.id}
                        className={`theme-card ${currentTheme === theme.id ? 'active' : ''}`}
                        onClick={() => onThemeChange(theme.id)}
                    >
                        <div
                            className="theme-preview"
                            style={{ background: theme.color }}
                        >
                            <theme.icon size={24} color={theme.id === 'light' ? '#000' : '#fff'} />
                        </div>
                        <span className="theme-name">{theme.name}</span>
                        {currentTheme === theme.id && <div className="active-dot" />}
                    </button>
                ))}
            </div>

            <style>{`
                .section-card {
                    background: var(--bg-surface);
                    border: 1px solid var(--border-color);
                    border-radius: 12px;
                    padding: 1.5rem;
                }
                .avatar-large {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: var(--brand-gradient);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                    font-weight: bold;
                    overflow: hidden; /* Ensure image stays in circle */
                }
                .avatar-overlay {
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.4);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0;
                    transition: opacity 0.2s;
                }
                .avatar-large:hover .avatar-overlay {
                    opacity: 1;
                }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { 100% { transform: rotate(360deg); } }
                .badge-role {
                    background: rgba(37, 99, 235, 0.2);
                    color: var(--color-primary);
                    padding: 2px 6px;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    font-weight: 600;
                }
                .btn-logout {
                    background: rgba(239, 68, 68, 0.1);
                    color: var(--color-error);
                    border: 1px solid rgba(239, 68, 68, 0.2);
                    padding: 0.5rem 1rem;
                    border-radius: 6px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-weight: 500;
                    transition: all 0.2s;
                }
                .btn-logout:hover {
                    background: var(--color-error);
                    color: white;
                }

                .theme-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                    gap: 1.5rem;
                }
                .theme-card {
                    background: var(--bg-surface);
                    border: 2px solid var(--border-color);
                    border-radius: 12px;
                    padding: 1rem;
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 0.8rem;
                    transition: all 0.2s;
                    position: relative;
                }
                .theme-card:hover {
                    border-color: var(--color-primary);
                    transform: translateY(-2px);
                }
                .theme-card.active {
                    border-color: var(--color-primary);
                    background: rgba(37, 99, 235, 0.1);
                }
                .theme-preview {
                    width: 60px;
                    height: 60px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                }
                .theme-name {
                    font-weight: 500;
                    color: var(--text-primary);
                }
                .active-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: var(--color-success);
                    position: absolute;
                    top: 10px;
                    right: 10px;
                }
            `}</style>
        </div>
    );
};

export default SettingsModule;
