'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import styles from './QRScanner.module.css';

export default function QRScanner({ onScan, onError }) {
    const scannerRef = useRef(null);
    const [isScanning, setIsScanning] = useState(false);

    useEffect(() => {
        if (!scannerRef.current) return;

        const scanner = new Html5QrcodeScanner(
            'qr-reader',
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            },
            false
        );

        scanner.render(
            (decodedText, decodedResult) => {
                setIsScanning(false);
                scanner.clear();
                if (onScan) {
                    onScan(decodedText);
                }
            },
            (errorMessage) => {
                // Ignore continuous scanning errors
            }
        );

        setIsScanning(true);

        return () => {
            scanner.clear().catch(console.error);
        };
    }, [onScan]);

    return (
        <div className={styles.scannerContainer}>
            <div id="qr-reader" ref={scannerRef} className={styles.scanner}></div>
            {isScanning && (
                <p className={styles.status}>Point camera at QR code...</p>
            )}
        </div>
    );
}
