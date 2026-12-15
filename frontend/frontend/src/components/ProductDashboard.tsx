import { useEffect, useState } from 'react';
import {
    getProducts,
    getProductById,
    updateStock,
    changeProductStatus,
    createProduct,
    updateProduct,
    getCategories,
    deleteProduct
} from '../api/productApi';
import type { Product, Category } from '../types';

export const ProductDashboard = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [totalElements, setTotalElements] = useState<number>(0);
    const itemsPerPage = 8;
    const [isServerPaging, setIsServerPaging] = useState<boolean>(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProductId, setEditingProductId] = useState<number | null>(null);
    const [formName, setFormName] = useState('');
    const [formPrice, setFormPrice] = useState(0);
    const [formSalePrice, setFormSalePrice] = useState(0);
    const [formInStock, setFormInStock] = useState(0);
    const [formMinStock, setFormMinStock] = useState(0);
    const [formActive, setFormActive] = useState("true");
    const [formCategoryId, setFormCategoryId] = useState<number>(0);
    const [detailProduct, setDetailProduct] = useState<Product | null>(null);

    const handleViewDetail = async (id: number) => {
        try {
            const data = await getProductById(id);
            setDetailProduct(data);
        } catch {
            alert("Gagal memuat detail produk!");
        }
    };

    const refreshAllData = async () => {
        try {
            const [productsPageData, categoriesData] = await Promise.all([
                getProducts(currentPage, itemsPerPage),
                getCategories()
            ]);

            if (productsPageData && Array.isArray(productsPageData.content)) {
                setIsServerPaging(true);
                setProducts(productsPageData.content);
                setTotalPages(productsPageData.totalPages || 1);
                setTotalElements(productsPageData.totalElements || productsPageData.content.length);
            } else if (Array.isArray(productsPageData)) {
                setIsServerPaging(false);
                setProducts(productsPageData);
                setTotalPages(Math.ceil(productsPageData.length / itemsPerPage) || 1);
                setTotalElements(productsPageData.length);
            } else {
                setProducts([]);
            }

            setCategories(Array.isArray(categoriesData) ? categoriesData : []);
            setError(null);
        } catch (err: any) {
            if (err?.response?.status === 404) {
                setProducts([]);
                setError(null);
            } else {
                setError("Terjadi kendala koneksi ke server.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshAllData();
    }, [currentPage]);

    const handleStockChange = async (id: number, type: 'IN' | 'OUT') => {
        try {
            await updateStock(id, { type, total: 1, description: `Manual ${type} via Dashboard` });
            refreshAllData();
        } catch {
            alert("Gagal mengubah stok!");
        }
    };

    const handleToggleStatus = async (id: number) => {
        try {
            await changeProductStatus(id);
            refreshAllData();
        } catch {
            alert("Gagal mengubah status produk!");
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Apakah Anda yakin ingin menghapus produk ini?")) return;
        try {
            await deleteProduct(id);
            refreshAllData();
        } catch {
            alert("Gagal menghapus produk!");
        }
    };

    const openAddModal = () => {
        setEditingProductId(null);
        setFormName('');
        setFormPrice(0);
        setFormSalePrice(0);
        setFormInStock(0);
        setFormMinStock(0);
        setFormActive("true");
        setFormCategoryId(categories[0]?.id || 0);
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const freshProduct = await getProductById(id);
            setEditingProductId(freshProduct.id);
            setFormName(freshProduct.name);
            setFormPrice(freshProduct.price);
            setFormSalePrice(freshProduct.salePrice);
            setFormInStock(freshProduct.inStock);
            setFormMinStock(freshProduct.minimumStock ?? 0);
            setFormActive(freshProduct.active ? "true" : "false");
            setFormCategoryId(freshProduct.categoryId || categories[0]?.id || 0);
            setIsModalOpen(true);
        } catch {
            alert("Gagal mengambil detail produk terbaru!");
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            name: formName,
            price: formPrice,
            salePrice: formSalePrice,
            inStock: formInStock,
            minimumStock: formMinStock,
            isActive: formActive,
            categoryId: formCategoryId
        };
        try {
            if (editingProductId) {
                await updateProduct(editingProductId, JSON.stringify(payload));
            } else {
                await createProduct(JSON.stringify(payload));
            }
            setIsModalOpen(false);
            refreshAllData();
        } catch {
            alert("Gagal menyimpan data produk!");
        }
    };

    const displayedProducts = isServerPaging
        ? products
        : products.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Memuat data produk...</div>;

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {detailProduct && (
                <div style={styles.modalOverlay} onClick={() => setDetailProduct(null)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                            Detail Produk #{detailProduct.id}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', color: '#334155' }}>
                            <div style={styles.detailRow}><span>Nama Barang</span><b>{detailProduct.name}</b></div>
                            <div style={styles.detailRow}><span>Kategori</span><b>{detailProduct.categoryName || '-'}</b></div>
                            <div style={styles.detailRow}><span>Harga Beli</span><b>Rp {detailProduct.price.toLocaleString()}</b></div>
                            <div style={styles.detailRow}><span>Harga Jual</span><b>Rp {detailProduct.salePrice.toLocaleString()}</b></div>
                            <div style={styles.detailRow}><span>Margin / Pcs</span><b style={{ color: '#10b981' }}>Rp {(detailProduct.salePrice - detailProduct.price).toLocaleString()}</b></div>
                            <div style={styles.detailRow}><span>Stok Tersedia</span><b>{detailProduct.inStock} Pcs (Min: {detailProduct.minimumStock ?? 0})</b></div>
                            <div style={styles.detailRow}><span>Status</span><b>{detailProduct.active ? 'Aktif' : 'Non-Aktif'}</b></div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                            <button onClick={() => setDetailProduct(null)} style={styles.buttonSave}>Tutup</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                        Master Produk
                    </h1>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Kelola katalog barang, harga, dan stok harian</p>
                </div>
                <button onClick={openAddModal} style={styles.buttonAdd}>
                    + Tambah Produk
                </button>
            </div>

            {error && (
                <div style={{ padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '10px', marginBottom: '20px', fontSize: '14px' }}>
                    {error}
                </div>
            )}

            <div style={styles.tableContainer}>
                <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Produk</th>
                                <th style={styles.th}>Kategori</th>
                                <th style={styles.th}>Harga</th>
                                <th style={styles.th}>Stok</th>
                                <th style={styles.th}>Status</th>
                                <th style={{ ...styles.th, textAlign: 'right' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedProducts.map((product) => (
                                <tr key={product.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={styles.td}>
                                        <div onClick={() => handleViewDetail(product.id)} style={{ fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}>{product.name}</div>
                                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>ID #{product.id}</div>
                                    </td>
                                    <td style={styles.td}>
                                        <span style={styles.badgeCategory}>{product.categoryName || '-'}</span>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>Rp {product.salePrice.toLocaleString()}</div>
                                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>Modal: Rp {product.price.toLocaleString()}</div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={{ fontWeight: 700, color: product.inStock <= product.minimumStock ? '#ef4444' : '#10b981' }}>{product.inStock} Pcs</div>
                                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>Min: {product.minimumStock}</div>
                                    </td>
                                    <td style={styles.td}>
                                        <span onClick={() => handleToggleStatus(product.id)} style={{
                                            ...styles.badgeStatus,
                                            backgroundColor: product.active ? '#dcfce7' : '#fee2e2',
                                            color: product.active ? '#15803d' : '#b91c1c',
                                        }}>
                                            {product.active ? 'Aktif' : 'Non-Aktif'}
                                        </span>
                                    </td>
                                    <td style={{ ...styles.td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                                        <button onClick={() => handleStockChange(product.id, 'IN')} style={styles.buttonGreen}>+1</button>
                                        <button onClick={() => handleStockChange(product.id, 'OUT')} style={styles.buttonRed}>-1</button>
                                        <button onClick={() => openEditModal(product.id)} style={styles.buttonEdit}>Edit</button>
                                        <button onClick={() => handleDelete(product.id)} style={styles.buttonDelete}>Hapus</button>
                                    </td>
                                </tr>
                            ))}
                            {displayedProducts.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                                        Belum ada data produk. Klik "+ Tambah Produk" untuk memulai.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '13px', color: '#64748b' }}>
                        Hal <b>{currentPage + 1}</b> / <b>{totalPages || 1}</b> ({totalElements} produk)
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            disabled={currentPage === 0}
                            onClick={() => setCurrentPage(p => p - 1)}
                            style={{ ...styles.pageBtn, opacity: currentPage === 0 ? 0.5 : 1, cursor: currentPage === 0 ? 'not-allowed' : 'pointer' }}
                        >
                            ◀ Prev
                        </button>
                        <button
                            disabled={currentPage >= totalPages - 1}
                            onClick={() => setCurrentPage(p => p + 1)}
                            style={{ ...styles.pageBtn, opacity: currentPage >= totalPages - 1 ? 0.5 : 1, cursor: currentPage >= totalPages - 1 ? 'not-allowed' : 'pointer' }}
                        >
                            Next ▶
                        </button>
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                            {editingProductId ? 'Edit Produk' : 'Tambah Produk Baru'}
                        </h3>
                        <form onSubmit={handleFormSubmit}>
                            <label style={styles.label}>Nama Produk</label>
                            <input type="text" value={formName} onChange={e => setFormName(e.target.value)} required style={styles.input} />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={styles.label}>Harga Beli</label>
                                    <input type="number" value={formPrice} onChange={e => setFormPrice(Number(e.target.value))} required style={styles.input} />
                                </div>
                                <div>
                                    <label style={styles.label}>Harga Jual</label>
                                    <input type="number" value={formSalePrice} onChange={e => setFormSalePrice(Number(e.target.value))} required style={styles.input} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={styles.label}>Stok Awal</label>
                                    <input type="number" value={formInStock} onChange={e => setFormInStock(Number(e.target.value))} required disabled={!!editingProductId} style={styles.input} />
                                </div>
                                <div>
                                    <label style={styles.label}>Min Stok</label>
                                    <input type="number" value={formMinStock} onChange={e => setFormMinStock(Number(e.target.value))} required style={styles.input} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={styles.label}>Status</label>
                                    <select value={formActive} onChange={e => setFormActive(e.target.value)} style={styles.input}>
                                        <option value="true">Aktif</option>
                                        <option value="false">Non-Aktif</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={styles.label}>Kategori</label>
                                    <select value={formCategoryId} onChange={e => setFormCategoryId(Number(e.target.value))} style={styles.input}>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} style={styles.buttonCancel}>Batal</button>
                                <button type="submit" style={styles.buttonSave}>Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

/* eslint-disable @typescript-eslint/no-explicit-any */
const styles: any = {
    tableContainer: { backgroundColor: '#ffffff', borderRadius: '14px', boxShadow: '0 1px 3px rgba(15,23,42,0.04)', overflow: 'hidden', border: '1px solid #e2e8f0' },
    table: { width: '100%', borderCollapse: 'collapse', minWidth: '680px' },
    th: { backgroundColor: '#f8fafc', padding: '14px 16px', textAlign: 'left', fontWeight: 700, color: '#475569', fontSize: '12px', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' },
    td: { padding: '14px 16px', fontSize: '14px', color: '#334155' },
    badgeCategory: { backgroundColor: '#eef2ff', color: '#4f46e5', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 600 },
    badgeStatus: { padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'inline-block' },
    buttonGreen: { backgroundColor: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', fontWeight: 700, fontSize: '12px' },
    buttonRed: { backgroundColor: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', fontWeight: 700, fontSize: '12px' },
    buttonEdit: { backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', fontWeight: 600, fontSize: '12px' },
    buttonDelete: { backgroundColor: '#fef2f2', color: '#dc2626', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' },
    buttonAdd: { backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(79,70,229,0.25)' },
    pageBtn: { padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '13px', fontWeight: 600, color: '#334155' },
    modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(2px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100, padding: '16px' },
    modalContent: { backgroundColor: 'white', padding: '24px', borderRadius: '16px', width: '100%', maxWidth: '460px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)' },
    detailRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' },
    label: { display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '5px', marginTop: '12px' },
    input: { width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontSize: '14px' },
    buttonCancel: { backgroundColor: '#f1f5f9', color: '#475569', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
    buttonSave: { backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }
};
