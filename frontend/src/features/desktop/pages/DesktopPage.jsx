import React, { useEffect, useState } from 'react';
import Sidebar from '../../../layout/Sidebar';
import WindowFrame from '../components/WindowFrame';
import Taskbar from '../components/Taskbar';
import { useWindow } from '../context/WindowContext';
import { getModuleComponent } from '../utils/moduleRegistry';
import '../styles/Desktop.css';

const DesktopContent = ({ user, onLogout, onUserUpdate }) => {
    const { windows, openWindow } = useWindow();
    const [theme, setTheme] = useState(localStorage.getItem('app_theme') || 'dark');

    useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('app_theme', theme);
    }, [theme]);

    const handleOpenModule = (moduleName) => {
        // Here we render the content fresh when opening
        const content = getModuleComponent(moduleName, {
            theme,
            setTheme,
            user,
            onLogout,
            onUserUpdate
        });
        openWindow(moduleName, content);
    };

    return (
        <div className="desktop">
            <Sidebar onOpenModule={handleOpenModule} />

            <div className="workspace">
                {windows.map(w => (
                    <WindowFrame
                        key={w.id}
                        id={w.id}
                        title={w.title}
                        zIndex={w.zIndex}
                        minimized={w.minimized}
                    >
                        {w.content}
                    </WindowFrame>
                ))}

                {windows.length === 0 && (
                    <div className="empty-state">
                        <h2>Bem-vindo ao CONVERTA</h2>
                        <p>Selecione um módulo no menu lateral para começar.</p>
                    </div>
                )}
            </div>

            <Taskbar />
        </div>
    );
};

// Wrapper ensuring Context is available
export default DesktopContent;
