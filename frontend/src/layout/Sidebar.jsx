import React, { useState } from 'react';
import { LayoutGrid, Users, Calendar, MessageSquare, Settings, ChevronLeft, ChevronRight, FileText, Shield } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

const Sidebar = ({ onOpenModule }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { unreadCounts } = useSocket() || {}; // Optional generic in case context missing

  // Calculate total unread
  const totalUnread = unreadCounts ? Object.values(unreadCounts).reduce((a, b) => a + b, 0) : 0;

  // Get user info
  const user = JSON.parse(localStorage.getItem('user_info') || '{}');

  const menuItems = [
    { id: 'dashboard', icon: LayoutGrid, label: 'Analytics', module: 'CONVERTA Analytics' },
    { id: 'leads', icon: Users, label: 'Leads', module: 'CONVERTA Leads' },
    { id: 'agenda', icon: Calendar, label: 'Agenda', module: 'CONVERTA Agenda' },
    { id: 'chat', icon: MessageSquare, label: 'Chat', module: 'CONVERTA Chat', badge: totalUnread },
    { id: 'reports', icon: FileText, label: 'Relatórios', module: 'Relatórios' },
  ].filter(item => {
    if (user.role === 'TELEMARKETING') {
      return !['reports', 'agenda'].includes(item.id);
    }
    return true;
  });

  return (
    <div className={`sidebar ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div className="sidebar-header">
        <div className="logo-area">
          <div className="logo-icon">C</div>
          {isExpanded && <span className="logo-text">ONVERTA</span>}
        </div>
        <button
          className="toggle-btn"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      <div className="menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className="menu-item"
            onClick={() => onOpenModule(item.module)}
            title={item.label}
            style={{ position: 'relative' }}
          >
            <item.icon size={22} className="menu-icon" />
            {isExpanded && <span className="menu-label">{item.label}</span>}

            {/* Badge for Chat */}
            {item.badge > 0 && (
              <span className="sidebar-badge">
                {item.badge > 9 ? '9+' : item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="bottom-menu">
        {user.role === 'GESTOR' && (
          <button
            className="menu-item"
            title="Admin"
            onClick={() => onOpenModule('Administração')}
          >
            <Shield size={22} className="menu-icon" />
            {isExpanded && <span className="menu-label">Admin</span>}
          </button>
        )}
        <button
          className="menu-item"
          title="Configs"
          onClick={() => onOpenModule('Settings')}
        >
          <Settings size={22} className="menu-icon" />
          {isExpanded && <span className="menu-label">Configurações</span>}
        </button>
      </div>

      <style>{`
        .sidebar {
          height: 100%;
          background: var(--bg-surface);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          padding: 1rem 0;
          z-index: 50;
          transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sidebar.collapsed { width: 64px; }
        .sidebar.expanded { width: 240px; }

        .sidebar-header {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 2rem;
            position: relative;
            height: 40px;
        }

        .logo-area {
            display: flex;
            align-items: center;
            overflow: hidden;
        }
        .logo-icon {
          width: 32px;
          height: 32px;
          background: var(--brand-gradient);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 800;
          font-size: 1rem;
          flex-shrink: 0;
        }
        .logo-text {
            margin-left: 2px;
            font-weight: 800;
            color: var(--text-primary);
            font-size: 1.1rem;
            white-space: nowrap;
        }

        .toggle-btn {
            position: absolute;
            right: -12px;
            top: 50%;
            transform: translateY(-50%);
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: var(--bg-surface);
            border: 1px solid var(--border-color);
            color: var(--text-secondary);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            z-index: 60;
            transition: right 0.3s ease;
        }
        .toggle-btn:hover {
            color: var(--color-primary);
            border-color: var(--color-primary);
        }
        .sidebar.expanded .toggle-btn {
            right: -12px;
        }


        .menu {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
          padding: 0 0.5rem;
          overflow-y: auto; /* Fix for cut-off content */
          min-height: 0; /* Important for flex child scrolling */
        }
        .menu-item {
          height: 48px;
          min-height: 48px; /* Prevent shrinking */
          border-radius: 8px;
          border: none;
          background: transparent;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          padding: 0 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
          width: 100%;
          justify-content: flex-start;
          overflow: hidden;
        }
        .sidebar.collapsed .menu-item { justify-content: center; padding: 0; }
        
        .menu-icon { flex-shrink: 0; }

        .menu-label {
            margin-left: 1rem;
            font-size: 0.9rem;
            font-weight: 500;
            white-space: nowrap;
        }

        .menu-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }
        [data-theme='light'] .menu-item:hover {
            background: rgba(0,0,0,0.05);
        }
        
        .sidebar-badge {
          position: absolute;
          top: 5px;
          right: 5px;
          background: #ef4444;
          color: white;
          font-size: 0.6rem;
          min-width: 16px;
          height: 16px;
          border-radius: 99px;
          padding: 0 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          z-index: 10;
        }
        
        .bottom-menu {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 1rem 0.5rem 1.5rem 0.5rem;
          border-top: 1px solid var(--border-color);
          margin-top: auto; /* Ensure it stays at bottom */
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
};

export default Sidebar;
