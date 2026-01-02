import React from 'react';
import { useWindow } from '../context/WindowContext';

const Taskbar = () => {
    const { windows, activeWindowId, focusWindow, toggleMinimize } = useWindow();

    return (
        <div className="taskbar">
            {windows.map(w => (
                <button
                    key={w.id}
                    className={`taskbar-item ${activeWindowId === w.id && !w.minimized ? 'active' : ''} ${w.minimized ? 'minimized' : ''}`}
                    onClick={() => w.minimized ? toggleMinimize(w.id) : focusWindow(w.id)}
                    title={w.title}
                >
                    <div className="taskbar-indicator"></div>
                    {w.title}
                </button>
            ))}
        </div>
    );
};

export default Taskbar;
