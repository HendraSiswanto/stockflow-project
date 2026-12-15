import React, { useEffect, useState } from 'react';
import { getProducts, getSummary } from '../api/productApi';
import type { Product, SummaryResponse } from '../types';

export const OverviewDashboard: React.FC = () => {
    const [topProducts, setTopProducts] = useState<Product[]>([]);
    const [summary, setSummary] = useState<SummaryResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const [pData, sData] = await Promise.all([getProducts(0, 10), getSummary()]);
                setSummary(sData);
                if (pData && Array.isArray(pData.content)) {
                    setTopProducts(pData.content);
                } else if (Array.isArray(pData)) {
                    setTopProducts(pData.slice(0, 10));
                } else {
                    setTopProducts([]);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadDashboard();
    }, []);

    if (loading) return <div style={{ padding: '32px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>Memuat ringkasan data...</div>;

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
                    Overview Dashboard
                </h1>
                <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
                    Ringkasan aset inventaris dan 10 produk teratas secara real-time
                </p>
            </div>

            {summary && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15,23,42,0.04)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Total Stok Masuk</span>
                            <span style={{ padding: '4px 8px', borderRadius: '6px', backgroundColor: '#dcfce7', color: '#15803d', fontSize: '12px', fontWeight: 700 }}>IN</span>
                        </div>
                        <div style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a' }}>{summary.totalInStock.toLocaleString()} <span style={{ fontSize: '14px', fontWeight: 500, color: '#64748b' }}>Pcs</span></div>
                    </div>

                    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15,23,42,0.04)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Total Stok Keluar</span>
                            <span style={{ padding: '4px 8px', borderRadius: '6px', backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '12px', fontWeight: 700 }}>OUT</span>
                        </div>
                        <div style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a' }}>{summary.totalOutStock.toLocaleString()} <span style={{ fontSize: '14px', fontWeight: 500, color: '#64748b' }}>Pcs</span></div>
                    </div>

                    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15,23,42,0.04)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Total Nilai Aset</span>
                            <span style={{ padding: '4px 8px', borderRadius: '6px', backgroundColor: '#eef2ff', color: '#4f46e5', fontSize: '12px', fontWeight: 700 }}>IDR</span>
                        </div>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: '#4f46e5' }}>Rp {summary.totalAssetForStock.toLocaleString()}</div>
                    </div>
                </div>
            )}

            <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15,23,42,0.04)', overflow: 'hidden' }}>
                <div style={{ padding: '18px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>📦 10 Produk Highlight</h3>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>{topProducts.length} item</span>
                </div>
                <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '480px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ padding: '12px 20px', textAlign: 'left', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Nama Produk</th>
                                <th style={{ padding: '12px 20px', textAlign: 'left', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Kategori</th>
                                <th style={{ padding: '12px 20px', textAlign: 'right', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Stok Aktif</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topProducts.map(p => (
                                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{p.name}</td>
                                    <td style={{ padding: '14px 20px', fontSize: '13px' }}>
                                        <span style={{ backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '6px', fontWeight: 500 }}>
                                            {p.categoryName || '-'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 700, textAlign: 'right', color: p.inStock <= p.minimumStock ? '#ef4444' : '#10b981' }}>
                                        {p.inStock} Pcs
                                    </td>
                                </tr>
                            ))}
                            {topProducts.length === 0 && (
                                <tr>
                                    <td colSpan={3} style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>Belum ada data produk.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
