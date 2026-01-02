import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Login';
import DesktopContent from './features/desktop/pages/DesktopPage';
import { WindowProvider } from './features/desktop/context/WindowContext';
import MonitorPanel from './features/monitor/pages/MonitorPage';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { SocketProvider } from './context/SocketContext';

function App() {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('user_info');
        return saved ? JSON.parse(saved) : null;
    });

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_info');
        setUser(null);
    };

    return (
        <Router>
            <Routes>
                {/* Public route for monitor */}
                <Route path="/monitor" element={<MonitorPanel />} />

                {/* Protected routes */}
                <Route
                    path="/*"
                    element={
                        !user ? (
                            <>
                                <Login onLogin={setUser} />
                                <ToastContainer theme="dark" />
                            </>
                        ) : (
                            <SocketProvider user={user}>
                                <WindowProvider>
                                    <div className="app">
                                        <DesktopContent user={user} onLogout={handleLogout} onUserUpdate={setUser} />
                                        <ToastContainer theme="dark" />
                                    </div>
                                </WindowProvider>
                            </SocketProvider>
                        )
                    }
                />
            </Routes>
        </Router>
    );
}

export default App;
