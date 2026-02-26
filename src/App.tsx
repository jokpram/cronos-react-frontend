import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ShopPage from './pages/ShopPage';
import TraceabilityPage from './pages/TraceabilityPage';
import FeaturesPage from './pages/FeaturesPage';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardDispatcher from './components/DashboardDispatcher';
import ChatFloatingUI from './components/ChatFloatingUI';
import { Toaster } from 'react-hot-toast';
import './index.css';

import { AnimatePresence } from 'framer-motion';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen mesh-gradient selection:bg-primary-200 selection:text-primary-900">
          <AnimatePresence mode="wait">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<><Navbar /><LandingPage /></>} />
              <Route path="/login" element={<><Navbar /><LoginPage /></>} />
              <Route path="/register" element={<><Navbar /><RegisterPage /></>} />
              <Route path="/features" element={<><Navbar /><FeaturesPage /></>} />
              <Route path="/traceability" element={<><Navbar /><TraceabilityPage /></>} />
              <Route path="/shop" element={<><Navbar /><ShopPage /></>} />

              {/* Protected Dashboard Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <DashboardDispatcher />
                  </DashboardLayout>
                </ProtectedRoute>
              } />

              <Route path="/dashboard/batches" element={
                <ProtectedRoute roles={['PETAMBAK', 'ADMIN']}>
                  <DashboardLayout>
                    <DashboardDispatcher />
                  </DashboardLayout>
                </ProtectedRoute>
              } />

              <Route path="/dashboard/deliveries" element={
                <ProtectedRoute roles={['LOGISTIK', 'ADMIN']}>
                  <DashboardLayout>
                    <DashboardDispatcher />
                  </DashboardLayout>
                </ProtectedRoute>
              } />

              <Route path="/dashboard/users" element={
                <ProtectedRoute roles={['ADMIN']}>
                  <DashboardLayout>
                    <DashboardDispatcher />
                  </DashboardLayout>
                </ProtectedRoute>
              } />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
          <ChatFloatingUI />
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'premium-glass !rounded-2xl !p-6 !shadow-2xl !border-white/50 !font-medium',
              duration: 4000
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  )
}

export default App
