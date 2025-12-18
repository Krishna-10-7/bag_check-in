'use client';

import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import styles from './page.module.css';

const QRScanner = dynamic(() => import('@/components/QRScanner'), { ssr: false });

export default function CheckoutPage() {
    const [scannedCode, setScannedCode] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleScan = async (qrCode) => {
        setScannedCode(qrCode);
        setLoading(true);
        setResult(null);

        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setResult(data);
        } catch (error) {
            setResult({ error: error.message });
        } finally {
            setLoading(false);
        }
    };

    const resetScan = () => {
        setScannedCode(null);
        setResult(null);
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <Link href="/" className={styles.backBtn}>← Back</Link>
                <h1>Check Out Bag</h1>
            </header>

            {!scannedCode && (
                <div className={styles.scannerSection}>
                    <QRScanner onScan={handleScan} />
                </div>
            )}

            {loading && (
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                    <p>Processing checkout...</p>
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
                            <h2>✅ Bag Ready for Pickup!</h2>
                            <div className={styles.locationBox}>
                                <span className={styles.locationLabel}>COLLECT BAG FROM:</span>
                                <span className={styles.locationValue}>{result.seatLabel}</span>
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
