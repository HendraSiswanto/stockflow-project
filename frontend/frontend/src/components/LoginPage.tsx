import React, { useState } from 'react';
import { loginUser, registerUser } from '../api/productApi';

interface LoginPageProps {
    onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = isRegister
                ? await registerUser({ username, password, fullName, role: 'ADMIN' })
                : await loginUser({ username, password });

            if (res.success && res.token) {
                localStorage.setItem('token', res.token);
                localStorage.setItem('user', JSON.stringify({
                    username: res.username,
                    fullName: res.fullName,
                    role: res.role
                }));
                onLoginSuccess();
            } else {
                setError(res.message || 'Username atau password tidak sesuai.');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Tidak dapat terhubung ke server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f8fafc',
                fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                padding: '1rem',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '380px',
                    backgroundColor: '#ffffff',
                    padding: '2rem',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.4rem', fontWeight: 700, color: '#0f172a' }}>
                        {isRegister ? 'Daftar Akun StockFlow' : 'Masuk ke StockFlow'}
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                        {isRegister
                            ? 'Buat akun baru untuk mengelola inventaris'
                            : 'Masukkan username dan password Anda'}
                    </p>
                </div>

                {error && (
                    <div
                        style={{
                            padding: '0.65rem 0.85rem',
                            marginBottom: '1rem',
                            borderRadius: '8px',
                            backgroundColor: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#dc2626',
                            fontSize: '0.85rem',
                        }}
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {isRegister && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                                Nama Lengkap
                            </label>
                            <input
                                type="text"
                                required
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Hendra Siswanto"
                                style={{
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    padding: '0.65rem 0.85rem',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '8px',
                                    fontSize: '0.9rem',
                                    outline: 'none',
                                }}
                            />
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                            Username
                        </label>
                        <input
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Masukkan username"
                            style={{
                                width: '100%',
                                boxSizing: 'border-box',
                                padding: '0.65rem 0.85rem',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                fontSize: '0.9rem',
                                outline: 'none',
                            }}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            style={{
                                width: '100%',
                                boxSizing: 'border-box',
                                padding: '0.65rem 0.85rem',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                fontSize: '0.9rem',
                                outline: 'none',
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            marginTop: '0.5rem',
                            padding: '0.75rem',
                            backgroundColor: '#4f46e5',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '0.925rem',
                            fontWeight: 600,
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.65 : 1,
                        }}
                    >
                        {loading ? 'Memproses...' : isRegister ? 'Daftar Akun' : 'Masuk'}
                    </button>
                </form>

                <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
                    <span>{isRegister ? 'Sudah memiliki akun?' : 'Belum memiliki akun?'}</span>
                    <button
                        type="button"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError('');
                        }}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#4f46e5',
                            fontWeight: 600,
                            cursor: 'pointer',
                            marginLeft: '0.25rem',
                            padding: 0,
                        }}
                    >
                        {isRegister ? 'Masuk di sini' : 'Daftar sekarang'}
                    </button>
                </div>
            </div>
        </div>
    );
};
