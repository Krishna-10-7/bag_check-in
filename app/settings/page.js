'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

export default function SettingsPage() {
    const [rows, setRows] = useState(5);
    const [columns, setColumns] = useState(10);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [currentConfig, setCurrentConfig] = useState({ rows: 0, columns: 0, total: 0 });

    useEffect(() => {
        fetchCurrentConfig();
    }, []);

    const fetchCurrentConfig = async () => {
        try {
            const response = await fetch('/api/seats');
            const data = await response.json();
            if (data.gridConfig) {
                setCurrentConfig({
                    rows: data.gridConfig.rows,
                    columns: data.gridConfig.columns,
                    total: data.stats?.total || 0
                });
                setRows(data.gridConfig.rows || 5);
                setColumns(data.gridConfig.columns || 10);
            }
        } catch (error) {
            console.error('Failed to fetch config:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const response = await fetch('/api/seats', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rows: parseInt(rows), columns: parseInt(columns) })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setMessage({ type: 'success', text: data.message });
            fetchCurrentConfig();
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <Link href="/" className={styles.backBtn}>← Back</Link>
                <h1>Settings</h1>
            </header>

            <div className={styles.currentConfig}>
                <h2>Current Configuration</h2>
                {currentConfig.total > 0 ? (
                    <p>
                        <strong>{currentConfig.rows} rows × {currentConfig.columns} columns</strong>
                        <span> = {currentConfig.total} seats</span>
                    </p>
                ) : (
                    <p className={styles.notConfigured}>Grid not configured yet</p>
                )}
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <h2>Configure Seat Grid</h2>
                <p className={styles.warning}>
                    ⚠️ Changing grid size will delete all existing seats.
                    Make sure no bags are checked in.
                </p>

                <div className={styles.inputGroup}>
                    <label htmlFor="rows">Rows</label>
                    <input
                        type="number"
                        id="rows"
                        min="1"
                        max="50"
                        value={rows}
                        onChange={(e) => setRows(e.target.value)}
                        required
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label htmlFor="columns">Columns</label>
                    <input
                        type="number"
                        id="columns"
                        min="1"
                        max="50"
                        value={columns}
                        onChange={(e) => setColumns(e.target.value)}
                        required
                    />
                </div>

                <div className={styles.preview}>
                    <strong>Preview:</strong> {rows} × {columns} = {rows * columns} seats
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating...' : 'Initialize Grid'}
                </button>

                {message && (
                    <div className={`${styles.message} ${styles[message.type]}`}>
                        {message.text}
                    </div>
                )}
            </form>
        </div>
    );
}
