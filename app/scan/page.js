'use client';

import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import styles from './page.module.css';

const QRScanner = dynamic(() => import('@/components/QRScanner'), { ssr: false });

export default function ScanPage() {
    const [scannedCode, setScannedCode] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

    const handleScan = async (qrCode) => {
        setScannedCode(qrCode);
        setLoading(true);
        setResult(null);

        try {
            const response = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode })
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.isNewUser) {
                    setShowForm(true);
                    setLoading(false);
                    return;
                }
                throw new Error(data.error);
            }

            setResult(data);
        } catch (error) {
            setResult({ error: error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleNewUser = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    qrCode: scannedCode,
                    ...formData
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setResult(data);
            setShowForm(false);
        } catch (error) {
            setResult({ error: error.message });
        } finally {
            setLoading(false);
        }
    };

    const resetScan = () => {
        setScannedCode(null);
        setResult(null);
        setShowForm(false);
        setFormData({ name: '', email: '', phone: '' });
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <Link href="/" className={styles.backBtn}>← Back</Link>
                <h1>Check In Bag</h1>
            </header>

            {!scannedCode && (
                <div className={styles.scannerSection}>
                    <QRScanner onScan={handleScan} />
                </div>
            )}

            {loading && (
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                    <p>Processing...</p>
                </div>
            )}

            {showForm && (
                <div className={styles.formSection}>
                    <h2>New Participant</h2>
                    <p>QR Code: <strong>{scannedCode}</strong></p>
                    <form onSubmit={handleNewUser}>
                        <input
                            type="text"
                            placeholder="Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                        <input
                            type="tel"
                            placeholder="Phone"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                        />
                        <button type="submit" disabled={loading}>Register & Check In</button>
                    </form>
                </div>
            )}

            {result && (
                <div className={`${styles.result} ${result.error ? styles.error : styles.success}`}>
                    {result.error ? (
                        <>
                            <h2>❌ Error</h2>
                            <p>{result.error}</p>
                        </>
                    ) : (
                        <>
                            <h2>{result.alreadyCheckedIn ? '⚠️ Already Checked In' : '✅ Bag Checked In!'}</h2>
                            <div className={styles.locationBox}>
                                <span className={styles.locationLabel}>PUT BAG AT:</span>
                                <span className={styles.locationValue}>{result.bag?.seat?.label}</span>
                            </div>
                            <div className={styles.resultDetails}>
                                <p><strong>Participant:</strong> {result.user?.name}</p>
                                <p><strong>QR Code:</strong> {result.user?.qrCode}</p>
                            </div>
                        </>
                    )}
                    <button onClick={resetScan} className={styles.resetBtn}>
                        Scan Another
                    </button>
                </div>
            )}
        </div>
    );
}
