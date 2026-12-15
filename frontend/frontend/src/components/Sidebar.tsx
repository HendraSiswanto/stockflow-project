import React, { useState, useEffect } from 'react';

interface SidebarProps {
    activeTab: 'overview' | 'products' | 'categories' | 'history';
    setActiveTab: (tab: 'overview' | 'products' | 'categories' | 'history') => void;
    onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout }) => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const menus: { id: typeof activeTab; label: string; shortLabel: string; icon: string }[] = [
        { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: '📊' },
        { id: 'products', label: 'Master Produk', shortLabel: 'Produk', icon: '📦' },
        { id: 'categories', label: 'Kategori', shortLabel: 'Kategori', icon: '🗂️' },
        { id: 'history', label: 'Riwayat Stok', shortLabel: 'Riwayat', icon: '🕒' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (onLogout) onLogout();
        else window.location.reload();
    };

    const userRaw = localStorage.getItem('user');
    const user = userRaw ? JSON.parse(userRaw) : { fullName: 'Admin', role: 'ADMIN' };

    if (isMobile) {
        return (
            <>
                {/* Mobile Top App Bar */}
                <header style={{
                    position: 'fixed', top: 0, left: 0, right: 0, height: '60px',
                    backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 16px', zIndex: 50, boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #4f46e5, #3b82f6)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '14px' }}>SF</div>
                        <span style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>StockFlow</span>
                    </div>
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontSize: '13px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}
                    >
                        {user.fullName?.split(' ')[0] || 'Akun'} ▾
                    </button>
                </header>

                {mobileOpen && (
                    <div style={{
                        position: 'fixed', top: '64px', right: '16px', backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px',
                        boxShadow: '0 10px 25px rgba(15,23,42,0.12)', zIndex: 60, minWidth: '180px'
                    }}>
                        <div style={{ padding: '4px 8px 8px', borderBottom: '1px solid #f1f5f9', marginBottom: '8px' }}>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{user.fullName}</div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{user.role}</div>
                        </div>
                        <button
                            onClick={handleLogout}
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: 'none', backgroundColor: '#fef2f2', color: '#dc2626', fontSize: '13px', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}
                        >
                            🚪 Keluar (Logout)
                        </button>
                    </div>
                )}

                {/* Mobile Bottom Navigation Bar */}
                <nav style={{
                    position: 'fixed', bottom: 0, left: 0, right: 0, height: '64px',
                    backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0',
                    display: 'flex', justifyContent: 'space-around', alignItems: 'center',
                    zIndex: 50, paddingBottom: 'env(safe-area-inset-bottom)'
                }}>
                    {menus.map((menu) => {
                        const isActive = activeTab === menu.id;
                        return (
                            <button
                                key={menu.id}
                                onClick={() => setActiveTab(menu.id)}
                                style={{
                                    flex: 1, height: '100%', border: 'none', background: 'none',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                    gap: '3px', cursor: 'pointer',
                                    color: isActive ? '#4f46e5' : '#64748b',
                                    fontWeight: isActive ? 700 : 500
                                }}
                            >
                                <span style={{ fontSize: '18px' }}>{menu.icon}</span>
                                <span style={{ fontSize: '11px' }}>{menu.shortLabel}</span>
                            </button>
                        );
                    })}
                </nav>
            </>
        );
    }

    return (
        <aside style={{
            width: '260px', backgroundColor: '#ffffff', height: '100vh', position: 'fixed',
            left: 0, top: 0, borderRight: '1px solid #e2e8f0', display: 'flex',
            flexDirection: 'column', zIndex: 40
        }}>
            <div style={{ padding: '24px 20px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #4f46e5, #3b82f6)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '16px' }}>SF</div>
                <div>
                    <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>StockFlow</h2>
                    <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Inventory Platform</span>
                </div>
            </div>

            <nav style={{ padding: '20px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {menus.map((menu) => {
                    const isActive = activeTab === menu.id;
                    return (
                        <button
                            key={menu.id}
                            onClick={() => setActiveTab(menu.id)}
                            style={{
                                display: 'flex', alignItems: 'center', width: '100%', padding: '12px 14px',
                                border: 'none', borderRadius: '10px', cursor: 'pointer', textAlign: 'left',
                                fontSize: '14px', transition: 'all 0.15s ease',
                                backgroundColor: isActive ? '#eef2ff' : 'transparent',
                                color: isActive ? '#4f46e5' : '#475569',
                                fontWeight: isActive ? 700 : 500,
                            }}
                        >
                            <span style={{ marginRight: '12px', fontSize: '17px' }}>{menu.icon}</span>
                            {menu.label}
                        </button>
                    );
                })}
            </nav>

            <div style={{ padding: '16px', borderTop: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{user.fullName || 'Hendra'}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{user.role || 'ADMIN'}</div>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    style={{
                        width: '100%', padding: '9px 12px', borderRadius: '8px',
                        border: '1px solid #fecaca', backgroundColor: '#fef2f2',
                        color: '#dc2626', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
                    }}
                >
                    🚪 Keluar (Logout)
                </button>
            </div>
        </aside>
    );
};
