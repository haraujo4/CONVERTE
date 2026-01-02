import React, { useState, useEffect } from 'react';
import { Clock, User } from 'lucide-react';
import io from 'socket.io-client';
import { monitorService } from '../services/monitorService';
import './MonitorPage.css';

const MonitorPage = () => {
    const [currentCall, setCurrentCall] = useState(null);
    const [recentCalls, setRecentCalls] = useState([]);
    const [socket, setSocket] = useState(null);

    // Play notification sound - Pleasant ding-dong
    const playNotificationSound = () => {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Helper function to play a note
        const playNote = (frequency, startTime, duration) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = 'sine'; // Smooth sine wave

            // Smooth envelope
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

            oscillator.start(startTime);
            oscillator.stop(startTime + duration);
        };

        // Play a pleasant "ding-dong" melody (E5 -> C5)
        const now = audioContext.currentTime;
        playNote(659.25, now, 0.4);      // E5 - "Ding"
        playNote(523.25, now + 0.2, 0.6); // C5 - "Dong"
    };

    const fetchRecentCalls = async () => {
        try {
            const data = await monitorService.getRecentCalls();
            setRecentCalls(data);
            if (data.length > 0 && !currentCall) {
                setCurrentCall(data[0]); // Set most recent as current if none
            }
        } catch (error) {
            console.error('Failed to fetch recent calls', error);
        }
    };

    useEffect(() => {
        // Connect to Socket.IO
        const newSocket = io('http://localhost:3000');
        setSocket(newSocket);

        // Fetch initial recent calls
        fetchRecentCalls();

        // Listen for new calls
        newSocket.on('appointment:called', (appointment) => {
            setCurrentCall(appointment);
            fetchRecentCalls(); // Refresh the list
            playNotificationSound(); // Play sound when new call arrives
        });

        // Auto-refresh every 30 seconds as fallback
        const interval = setInterval(fetchRecentCalls, 30000);

        return () => {
            newSocket.close();
            clearInterval(interval);
        };
    }, []);

    const formatDateTime = (dateString) => {
        const date = new Date(dateString);
        return {
            date: date.toLocaleDateString('pt-BR'),
            time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };
    };

    return (
        <div className="monitor-panel">
            <div className="monitor-header">
                <h1>Painel de Atendimento</h1>
                <div className="current-time">
                    {new Date().toLocaleTimeString('pt-BR')}
                </div>
            </div>

            {currentCall ? (
                <div className="current-call animate-slide-in">
                    <div className="call-badge">AGORA</div>
                    <div className="call-name">{currentCall.lead.name}</div>
                    <div className="call-details">
                        <div className="call-detail-item">
                            <Clock size={32} />
                            <div>
                                <div className="detail-label">Data e Horário</div>
                                <div className="detail-value">
                                    {formatDateTime(currentCall.date).date} às {formatDateTime(currentCall.date).time}
                                </div>
                            </div>
                        </div>
                        <div className="call-detail-item">
                            <User size={32} />
                            <div>
                                <div className="detail-label">Código</div>
                                <div className="detail-value">{currentCall.code}</div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="no-calls">
                    <p>Aguardando próximo atendimento...</p>
                </div>
            )}

            <div className="recent-calls-section">
                <h2>Últimos Atendimentos</h2>
                <div className="recent-calls-grid">
                    {recentCalls.slice(0, 6).map((call, index) => (
                        <div
                            key={call.id}
                            className={`recent-call-card ${index === 0 ? 'most-recent' : ''}`}
                        >
                            <div className="recent-call-name">{call.lead.name}</div>
                            <div className="recent-call-time">
                                {formatDateTime(call.calledAt).time}
                            </div>
                            <div className="recent-call-code">{call.code}</div>
                        </div>
                    ))}
                </div>
            </div>


        </div>
    );
};

export default MonitorPage;
