import React, { createContext, useContext, useState } from 'react';

const WindowContext = createContext();

export const useWindow = () => {
    const context = useContext(WindowContext);
    if (!context) {
        throw new Error('useWindow must be used within a WindowProvider');
    }
    return context;
};

export const WindowProvider = ({ children }) => {
    const [windows, setWindows] = useState([]);
    const [activeWindowId, setActiveWindowId] = useState(null);
    const [nextZIndex, setNextZIndex] = useState(10);

    const openWindow = (moduleName, content) => {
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
            content
        };

        setWindows([...windows, newWindow]);
        setActiveWindowId(newWindow.id);
        setNextZIndex(prev => prev + 1);
    };

    const closeWindow = (id) => {
        setWindows(prev => prev.filter(w => w.id !== id));
        if (activeWindowId === id) setActiveWindowId(null);
    };

    const focusWindow = (id) => {
        setActiveWindowId(id);
        setWindows(prev => prev.map(w =>
            w.id === id ? { ...w, zIndex: nextZIndex } : w
        ));
        setNextZIndex(prev => prev + 1);
    };

    const toggleMinimize = (id) => {
        setWindows(prev => prev.map(w =>
            w.id === id ? { ...w, minimized: !w.minimized } : w
        ));

        if (activeWindowId === id) {
            setActiveWindowId(null);
        }
    };

    return (
        <WindowContext.Provider value={{
            windows,
            activeWindowId,
            openWindow,
            closeWindow,
            focusWindow,
            toggleMinimize
        }}>
            {children}
        </WindowContext.Provider>
    );
};
