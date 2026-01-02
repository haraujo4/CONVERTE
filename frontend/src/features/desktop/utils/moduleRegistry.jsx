import React from 'react';
import LeadsModule from '../../leads/pages/LeadsPage';
import AgendaModule from '../../agenda/pages/AgendaPage';
import ChatModule from '../../chat/pages/ChatPage';
import DashboardModule from '../../dashboard/pages/DashboardPage';
import ReportsModule from '../../reports/pages/ReportsPage';
import AdminModule from '../../admin/pages/AdminPage';
import SettingsModule from '../../settings/SettingsModule';

export const getModuleComponent = (moduleName, props = {}) => {
    switch (moduleName) {
        case 'CONVERTA Leads':
            return <LeadsModule {...props} />;
        case 'CONVERTA Agenda':
            return <AgendaModule {...props} />;
        case 'CONVERTA Chat':
            return <ChatModule {...props} />;
        case 'CONVERTA Analytics':
            return <DashboardModule {...props} />;
        case 'Relatórios':
            return <ReportsModule {...props} />;
        case 'Administração':
            return <AdminModule user={props.user} />;
        case 'Settings':
            return <SettingsModule
                currentTheme={props.theme}
                onThemeChange={props.setTheme}
                user={props.user}
                onLogout={props.onLogout}
                onUserUpdate={props.onUserUpdate}
            />;
        default:
            return <div>Módulo não encontrado: {moduleName}</div>;
    }
};
