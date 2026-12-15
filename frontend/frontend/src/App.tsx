import { useState,useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ProductDashboard } from './components/ProductDashboard';
import { CategoryManager } from './components/CategoryManager';
import { HistoryLogs } from './components/HistoryLogs';
import { LoginPage } from './components/LoginPage';

function App() {
        const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'categories' | 'history'>('overview');
    // Di dalam function App()
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
        return Boolean(localStorage.getItem('token'));
    });

    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const handleLogout = () => setIsAuthenticated(false);
        window.addEventListener('auth-logout', handleLogout);
        return () => window.removeEventListener('auth-logout', handleLogout);
    }, []);

    if (!isAuthenticated) {
        return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
    }

    // ... lanjutkan return tampilan Dashboard StockFlow Anda yang sudah ada di bawah ini

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':
                return <OverviewDashboard />;
            case 'products':
                return <ProductDashboard />;
            case 'categories':
                return <CategoryManager />;
            case 'history':
                return <HistoryLogs />;
            default:
                return <OverviewDashboard />;
        }
    };

    return (
        <div style={{ display: 'flex', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
            {/* Navigasi Panel Samping */}
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Konten Halaman Aktif di Sebelah Kanan */}
            <main  style={{
                marginLeft: isMobile ? 0 : '260px',
                padding: isMobile ? '76px 16px 84px 16px' : '32px',
                minHeight: '100vh',
                backgroundColor: '#f8fafc',
            }}>
                {renderContent()}
            </main>
        </div>
    );
}

export default App;