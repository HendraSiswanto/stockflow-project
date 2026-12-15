import { useEffect, useState } from 'react';
import { getAllHistory, getProductHistory, getProducts } from '../api/productApi';
import type { History, Product } from '../types';

export const HistoryLogs = () => {
    const [logs, setLogs] = useState<History[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedProductId, setSelectedProductId] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProductsDropdown = async () => {
            try {
                const pData = await getProducts(0, 100);
                const list = Array.isArray(pData?.content) ? pData.content : Array.isArray(pData) ? pData : [];
                setProducts(list);
            } catch (err) {
                console.error(err);
            }
        };
        loadProductsDropdown();
    }, []);

    useEffect(() => {
        const loadHistory = async () => {
            setLoading(true);
            try {
                const data = selectedProductId === 0
                    ? await getAllHistory()
                    : await getProductHistory(selectedProductId);
                setLogs(Array.isArray(data) ? data : []);
            } catch {
                setLogs([]);
            } finally {
                setLoading(false);
            }
        };
        loadHistory();
    }, [selectedProductId]);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                        Log Riwayat Mutasi
                    </h1>
                    <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
                        Audit seluruh pergerakan stok masuk dan keluar barang
                    </p>
                </div>

                <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(Number(e.target.value))}
                    style={{
                        padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1',
                        fontSize: '14px', color: '#0f172a', backgroundColor: '#ffffff',
                        minWidth: '220px', cursor: 'pointer', fontWeight: 500
                    }}
                >
                    <option value={0}>Semua Produk</option>
                    {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15,23,42,0.04)', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>Memuat riwayat...</div>
                ) : (
                    <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '640px' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ padding: '14px 16px', textAlign: 'left', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Waktu</th>
                                    <th style={{ padding: '14px 16px', textAlign: 'left', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Produk</th>
                                    <th style={{ padding: '14px 16px', textAlign: 'center', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Tipe</th>
                                    <th style={{ padding: '14px 16px', textAlign: 'right', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Jumlah</th>
                                    <th style={{ padding: '14px 16px', textAlign: 'left', color: '#475569', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Keterangan</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', color: '#64748b', whiteSpace: 'nowrap' }}>
                                            {new Date(log.date).toLocaleString('id-ID')}
                                        </td>
                                        <td style={{ padding: '14px 16px' }}>
                                            <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{log.productName}</div>
                                            <div style={{ fontSize: '12px', color: '#94a3b8' }}>{log.productCategory || '-'}</div>
                                        </td>
                                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                                            <span style={{
                                                padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
                                                backgroundColor: log.type === 'IN' ? '#dcfce7' : '#fee2e2',
                                                color: log.type === 'IN' ? '#15803d' : '#dc2626'
                                            }}>
                                                {log.type === 'IN' ? 'MASUK' : 'KELUAR'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, fontSize: '14px', color: log.type === 'IN' ? '#10b981' : '#ef4444' }}>
                                            {log.type === 'IN' ? `+${log.inStock}` : `-${log.outStock}`} Pcs
                                        </td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', color: '#475569' }}>{log.description}</td>
                                    </tr>
                                ))}
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                                            Belum ada riwayat mutasi barang.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};
