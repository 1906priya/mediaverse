import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease' }}>
        <div style={{ fontSize: 80, marginBottom: 16 }}>📹</div>
        <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '4rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent), var(--pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 12 }}>404</h1>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>Page Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: 14 }}>
          This page doesn't exist or has been moved.
        </p>
        <Link to="/" style={{
          display: 'inline-block', padding: '12px 32px',
          background: 'linear-gradient(135deg, var(--accent), var(--pink))',
          color: 'white', borderRadius: 100, fontWeight: 700, textDecoration: 'none'
        }}>
          Go Home
        </Link>
      </div>
    </main>
  );
}
