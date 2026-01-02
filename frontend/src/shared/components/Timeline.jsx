import React, { useState, useEffect } from 'react';
import './Timeline.css';
import { Clock, User, MessageSquare, Phone, FileText } from 'lucide-react';
import { toast } from 'react-toastify';

const Timeline = ({ leadId }) => {
    const [interactions, setInteractions] = useState([]);
    const [newNote, setNewNote] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchHistory = async () => {
        try {
            const storedToken = localStorage.getItem('auth_token');
            const response = await fetch(`http://localhost:3000/api/interactions/${leadId}`, {
                headers: { 'Authorization': `Bearer ${storedToken}` }
            });
            if (response.ok) {
                const data = await response.json();
                setInteractions(data);
            }
        } catch (error) {
            console.error("Failed to load history", error);
        }
    };

    useEffect(() => {
        if (leadId) fetchHistory();
    }, [leadId]);

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!newNote.trim()) return;

        setLoading(true);
        try {
            const storedToken = localStorage.getItem('auth_token');
            const response = await fetch('http://localhost:3000/api/interactions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`
                },
                body: JSON.stringify({
                    leadId,
                    content: newNote,
                    type: 'NOTE'
                })
            });
            if (response.ok) {
                setNewNote('');
                fetchHistory();
                toast.success('Nota adicionada!');
            }
        } catch (error) {
            toast.error('Erro ao adicionar nota');
        } finally {
            setLoading(false);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'CALL': return <Phone size={14} />;
            case 'NOTE': return <FileText size={14} />;
            default: return <MessageSquare size={14} />;
        }
    };

    return (
        <div className="timeline-container">
            <div className="timeline-header">
                <h4>Histórico do Cliente</h4>
            </div>

            <div className="timeline-list">
                {interactions.map((item) => (
                    <div key={item.id} className="timeline-item">
                        <div className="timeline-marker"></div>
                        <div className="timeline-content">
                            <div className="timeline-meta">
                                <span className="author">
                                    <User size={10} style={{ marginRight: 4 }} />
                                    {item.user?.name || 'Sistema'} ({item.user?.role || 'System'})
                                </span>
                                <span className="date">
                                    {new Date(item.createdAt).toLocaleString()}
                                </span>
                            </div>
                            <div className="timeline-body">
                                <span className="type-icon">{getIcon(item.type)}</span>
                                {item.content}
                            </div>
                        </div>
                    </div>
                ))}
                {interactions.length === 0 && <div className="empty-history">Nenhum histórico registrado.</div>}
            </div>

            <form className="timeline-input" onSubmit={handleAddNote}>
                <input
                    placeholder="Adicionar observação..."
                    value={newNote}
                    onChange={e => setNewNote(e.target.value)}
                    disabled={loading}
                />
                <button type="submit" disabled={loading}>Enviar</button>
            </form>


        </div>
    );
};

export default Timeline;
