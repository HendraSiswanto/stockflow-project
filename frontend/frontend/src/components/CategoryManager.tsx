import { useEffect, useState } from 'react';
import { getCategories, createCategory, deleteCategory, updateCategory } from '../api/productApi';
import type { Category } from '../types';

export const CategoryManager = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCategoriesSafe = async () => {
        try {
            const data = await getCategories();
            setCategories(Array.isArray(data) ? data : []);
            setError(null);
        } catch (err: any) {
            if (err?.response?.status === 404) {
                setCategories([]);
                setError(null);
            } else {
                setError("Terjadi kendala koneksi saat memuat kategori.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategoriesSafe();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;
        try {
            await createCategory(newCategoryName);
            setNewCategoryName('');
            await fetchCategoriesSafe();
        } catch {
            alert("Gagal menambahkan kategori baru!");
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Apakah Anda yakin ingin menghapus kategori ini?")) return;
        try {
            await deleteCategory(id);
            await fetchCategoriesSafe();
        } catch {
            alert("Gagal menghapus kategori!");
        }
    };

    const handleUpdate = async (id: number) => {
        if (!editingName.trim()) return;
        try {
            await updateCategory(id, editingName);
            setEditingId(null);
            setEditingName('');
            await fetchCategoriesSafe();
        } catch {
            alert("Gagal memperbarui kategori!");
        }
    };

    if (loading) return <div style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>Memuat kategori...</div>;

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                    Manajemen Kategori
                </h1>
                <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Kelompokkan produk agar mudah dicari dan diaudit</p>
            </div>

            <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15,23,42,0.04)' }}>
                {error && (
                    <div style={{ padding: '12px 16px', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleCreate} style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '24px' }}>
                    <input
                        type="text"
                        placeholder="Nama kategori baru (misal: Minuman, Alat Tulis)"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        style={{ flex: '1 1 220px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px', outline: 'none' }}
                    />
                    <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                        + Tambah
                    </button>
                </form>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
                    {categories.map((category) => (
                        <div key={category.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '14px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                            {editingId === category.id ? (
                                <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                                    <input
                                        type="text"
                                        value={editingName}
                                        onChange={(e) => setEditingName(e.target.value)}
                                        style={{ flex: 1, minWidth: 0, padding: '6px 10px', border: '1px solid #4f46e5', borderRadius: '6px', fontSize: '14px' }}
                                    />
                                    <button onClick={() => handleUpdate(category.id)} style={{ padding: '6px 10px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>✓</button>
                                    <button onClick={() => setEditingId(null)} style={{ padding: '6px 10px', backgroundColor: '#64748b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>✕</button>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                                    <div>
                                        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{category.name}</div>
                                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>ID #{category.id}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => { setEditingId(category.id); setEditingName(category.name); }} style={{ border: 'none', background: '#eef2ff', color: '#4f46e5', padding: '5px 10px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}>Edit</button>
                                        <button onClick={() => handleDelete(category.id)} style={{ border: 'none', background: '#fef2f2', color: '#dc2626', padding: '5px 10px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}>Hapus</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    {categories.length === 0 && (
                        <div style={{ color: '#94a3b8', fontSize: '14px', gridColumn: '1/-1', textAlign: 'center', padding: '20px' }}>
                            Belum ada data kategori.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
