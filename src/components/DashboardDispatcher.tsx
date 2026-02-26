import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import PetambakDashboard from '../pages/PetambakDashboard';
import LogistikDashboard from '../pages/LogistikDashboard';
import KonsumenDashboard from '../pages/KonsumenDashboard';
import AdminDashboard from '../pages/AdminDashboard';

const DashboardDispatcher: React.FC = () => {
    const { user } = useAuthStore();

    if (!user) return <Navigate to="/login" replace />;

    const role = user.roles[0];

    switch (role) {
        case 'ROLE_PETAMBAK':
            return <PetambakDashboard />;
        case 'ROLE_LOGISTIK':
            return <LogistikDashboard />;
        case 'ROLE_ADMIN':
            return <AdminDashboard />;
        case 'ROLE_KONSUMEN':
        default:
            return <KonsumenDashboard />;
    }
};

export default DashboardDispatcher;
