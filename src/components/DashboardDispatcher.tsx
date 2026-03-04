import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import PetambakDashboard from '../pages/PetambakDashboard';
import LogistikDashboard from '../pages/LogistikDashboard';
import KonsumenDashboard from '../pages/KonsumenDashboard';
import AdminDashboard from '../pages/AdminDashboard';

import ChatView from './ChatView';
import SettingsView from './SettingsView';
import WalletView from './WalletView';
import ProfilePage from '../pages/ProfilePage';
import SocialFeedPage from '../pages/SocialFeedPage';

const DashboardDispatcher: React.FC = () => {
    const { user } = useAuthStore();
    const location = useLocation();

    if (!user) return <Navigate to="/login" replace />;

    const role = user.roles[0];
    const path = location.pathname;
    const lastSegment = path.split('/').pop() || 'overview';
    const view = lastSegment === 'dashboard' ? 'overview' : lastSegment;

    if (view === 'chat') return <ChatView />;
    if (view === 'settings') return <SettingsView />;
    if (view === 'wallet') return <WalletView />;
    if (view === 'profile') return <ProfilePage />;
    if (view === 'feed') return <SocialFeedPage />;
    if (view === 'validation' && role === 'ROLE_ADMIN') return <AdminDashboard view="validation" />;
    if (view === 'reports' && role === 'ROLE_ADMIN') return <AdminDashboard view="reports" />;

    switch (role) {
        case 'ROLE_PETAMBAK':
            return <PetambakDashboard view={view} />;
        case 'ROLE_LOGISTIK':
            return <LogistikDashboard view={view} />;
        case 'ROLE_ADMIN':
            return <AdminDashboard view={view} />;
        case 'ROLE_KONSUMEN':
        default:
            return <KonsumenDashboard view={view} />;
    }
};

export default DashboardDispatcher;
