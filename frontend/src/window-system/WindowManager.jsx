import React, { useState } from 'react';
import Sidebar from '../layout/Sidebar';
import Window from './Window';
import LeadsModule from '../features/leads/pages/LeadsPage';
import AgendaModule from '../features/agenda/pages/AgendaPage';
import ChatModule from '../features/chat/pages/ChatPage';

import SettingsModule from '../features/settings/SettingsModule';

import DashboardModule from '../features/dashboard/pages/DashboardPage';
import ReportsModule from '../features/reports/pages/ReportsPage';
import AdminModule from '../features/admin/pages/AdminPage';

// Move MODULE_COMPONENTS inside or handle logic dynamically
// Placeholder removed

const WindowManager = ({ user, onLogout, onUserUpdate }) => {
    const [windows, setWindows] = useState([]);
    const [activeWindowId, setActiveWindowId] = useState(null);
    const [nextZIndex, setNextZIndex] = useState(10);
    const [theme, setTheme] = useState(localStorage.getItem('app_theme') || 'dark');

    React.useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('app_theme', theme);
    }, [theme]);

    const getModuleContent = (moduleName) => {
        switch (moduleName) {
            case 'CONVERTA Leads': return <LeadsModule />;
            case 'CONVERTA Agenda': return <AgendaModule />;
            case 'CONVERTA Chat': return <ChatModule />;
            case 'CONVERTA Analytics': return <DashboardModule />;
            case 'Relatórios': return <ReportsModule />;
            case 'Administração': return <AdminModule user={user} />;
            case 'Settings': return <SettingsModule currentTheme={theme} onThemeChange={setTheme} user={user} onLogout={onLogout} onUserUpdate={onUserUpdate} />;
            default: return <div>Module not found</div>;
        }
    };

    const openWindow = (moduleName) => {
        const existing = windows.find(w => w.title === moduleName);
        if (existing) {
            focusWindow(existing.id);
            if (existing.minimized) {
                toggleMinimize(existing.id);
            }
            return;
        }

        const newWindow = {
            id: Date.now(),
            title: moduleName,
            zIndex: nextZIndex,
            minimized: false,
            content: getModuleContent(moduleName)
        };

        setWindows([...windows, newWindow]);
        setActiveWindowId(newWindow.id);
        setNextZIndex(nextZIndex + 1);
    };

    const closeWindow = (id) => {
        setWindows(windows.filter(w => w.id !== id));
        if (activeWindowId === id) setActiveWindowId(null);
    };

    const focusWindow = (id) => {
        setActiveWindowId(id);
        setWindows(windows.map(w =>
            w.id === id ? { ...w, zIndex: nextZIndex } : w
        ));
        setNextZIndex(nextZIndex + 1);
    };

    const toggleMinimize = (id) => {
        setWindows(windows.map(w =>
            w.id === id ? { ...w, minimized: !w.minimized } : w
        ));
        // If minimizing active window, clear active or activate next top
        if (activeWindowId === id) {
            setActiveWindowId(null);
        }
    };

    return (
        <div className="desktop">
            <Sidebar onOpenModule={openWindow} />

            <div className="workspace">
                {windows.map(w => (
                    <Window
                        key={w.id}
                        id={w.id}
                        title={w.title}
                        isActive={activeWindowId === w.id}
                        onClose={closeWindow}
                        onFocus={focusWindow}
                        onMinimize={toggleMinimize}
                        zIndex={w.zIndex}
                        minimized={w.minimized}
                    >
                        {w.content}
                    </Window>
                ))}

                {windows.length === 0 && (
                    <div className="empty-state">
                        <h2>Bem-vindo ao CONVERTA</h2>
                        <p>Selecione um módulo no menu lateral para começar.</p>
                    </div>
                )}
            </div>

            {/* Taskbar for Minimized Windows */}
            <div className="taskbar">
                {windows.map(w => (
                    <button
                        key={w.id}
                        className={`taskbar-item ${activeWindowId === w.id && !w.minimized ? 'active' : ''} ${w.minimized ? 'minimized' : ''}`}
                        onClick={() => w.minimized ? toggleMinimize(w.id) : focusWindow(w.id)}
                    >
                        <div className="taskbar-indicator"></div>
                        {w.title}
                    </button>
                ))}
            </div>

            <style>{`
                .desktop {
                  display: flex;
                  height: 100vh;
                  width: 100%;
                  background-image: radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px);
                  background-size: 30px 30px;
                  position: relative;
                }
                .workspace {
                  flex: 1;
                  position: relative;
                  overflow: hidden;
                  /* Leave space for taskbar */
                  margin-bottom: 48px; 
                }
                .empty-state {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    text-align: center;
                    color: var(--text-secondary);
                    pointer-events: none;
                }
                .empty-state h2 {
                    margin-bottom: 0.5rem;
                    color: var(--text-primary);
                }
                .taskbar {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    left: 64px; /* Align with sidebar width when collapsed (approx) - actually let's just absolute it to right of sidebar or just full bottom with z-index */
                    left: 0; /* Or just full width overlaying sidebar bottom? Sidebar is height 100%. Sidebar is flex item. */
                    /* Sidebar is direct child of desktop. Workspace is flex 1. Let's put taskbar inside workspace or overlay? */
                    /* Best: Taskbar is absolute bottom of Workspace */
                } 
            `}</style>
            <style>{`
                 /* Overriding desktop layout slightly to fit taskbar */
                 .workspace {
                     display: flex;
                     flex-direction: column;
                 }
                 .taskbar {
                     height: 48px;
                     background: rgba(11, 18, 32, 0.9);
                     border-top: 1px solid var(--border-color);
                     display: flex;
                     align-items: center;
                     padding: 0 1rem;
                     gap: 0.5rem;
                     z-index: 200;
                     backdrop-filter: blur(8px);
                     position: absolute;
                     bottom: 0;
                     width: 100%;
                 }
                 .taskbar-item {
                     background: transparent;
                     border: 1px solid transparent;
                     color: var(--text-secondary);
                     padding: 0.5rem 1rem;
                     border-radius: 6px;
                     cursor: pointer;
                     font-size: 0.85rem;
                     transition: all 0.2s;
                     position: relative;
                     min-width: 120px;
                     text-align: left;
                 }
                 .taskbar-item:hover {
                     background: rgba(255,255,255,0.05);
                     color: white;
                 }
                 .taskbar-item.active {
                     background: rgba(37, 99, 235, 0.2);
                     color: var(--color-primary);
                     border-color: rgba(37, 99, 235, 0.3);
                 }
                 .taskbar-item.minimized {
                     opacity: 0.7;
                 }
                 .taskbar-indicator {
                     position: absolute;
                     bottom: -1px;
                     left: 50%;
                     transform: translateX(-50%);
                     width: 20px;
                     height: 2px;
                     background: transparent;
                     border-radius: 2px;
                 }
                 .taskbar-item.active .taskbar-indicator {
                     background: var(--color-primary);
                 }
             `}</style>
        </div>
    );
};

export default WindowManager;
