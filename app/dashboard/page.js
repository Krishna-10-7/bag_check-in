'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import SeatGrid from '@/components/SeatGrid';
import BagCard from '@/components/BagCard';
import styles from './page.module.css';

export default function DashboardPage() {
    const [seats, setSeats] = useState([]);
    const [bags, setBags] = useState([]);
    const [gridConfig, setGridConfig] = useState({ rows: 0, columns: 0 });
    const [seatStats, setSeatStats] = useState({ total: 0, available: 0, occupied: 0 });
    const [bagStats, setBagStats] = useState({ total: 0, checkedIn: 0, checkedOut: 0 });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [selectedSeat, setSelectedSeat] = useState(null);

    const fetchData = async () => {
        try {
            const [seatsRes, bagsRes] = await Promise.all([
                fetch('/api/seats'),
                fetch(`/api/bags?status=${filter}&search=${search}`)
            ]);

            const seatsData = await seatsRes.json();
            const bagsData = await bagsRes.json();

            setSeats(seatsData.seats || []);
            setGridConfig(seatsData.gridConfig || { rows: 0, columns: 0 });
            setSeatStats(seatsData.stats || { total: 0, available: 0, occupied: 0 });
            setBags(bagsData.bags || []);
            setBagStats(bagsData.stats || { total: 0, checkedIn: 0, checkedOut: 0 });
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filter, search]);

    const handleCheckout = async (bag) => {
        if (!confirm(`Checkout bag for ${bag.user?.name}?`)) return;

        try {
            const response = await fetch('/api/bags', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bagId: bag.id, action: 'checkout' })
            });

            if (response.ok) {
                fetchData();
            }
        } catch (error) {
            console.error('Checkout failed:', error);
        }
    };

    const handleSeatClick = (seat) => {
        setSelectedSeat(seat);
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <Link href="/" className={styles.backBtn}>← Back</Link>
                <h1>Dashboard</h1>
            </header>

            <div className={styles.stats}>
                <div className={styles.statCard}>
                    <span className={styles.statValue}>{seatStats.total}</span>
                    <span className={styles.statLabel}>Total Seats</span>
                </div>
                <div className={`${styles.statCard} ${styles.available}`}>
                    <span className={styles.statValue}>{seatStats.available}</span>
                    <span className={styles.statLabel}>Available</span>
                </div>
                <div className={`${styles.statCard} ${styles.occupied}`}>
                    <span className={styles.statValue}>{seatStats.occupied}</span>
                    <span className={styles.statLabel}>Occupied</span>
                </div>
                <div className={`${styles.statCard} ${styles.checkedOut}`}>
                    <span className={styles.statValue}>{bagStats.checkedOut}</span>
                    <span className={styles.statLabel}>Checked Out</span>
                </div>
            </div>

            <section className={styles.gridSection}>
                <h2>Seat Grid ({gridConfig.rows} × {gridConfig.columns})</h2>
                <SeatGrid
                    seats={seats}
                    gridConfig={gridConfig}
                    onSeatClick={handleSeatClick}
                />
            </section>

            {selectedSeat && selectedSeat.bags && selectedSeat.bags.length > 0 && (
                <div className={styles.seatDetail}>
                    <h3>Seat {selectedSeat.label}</h3>
                    <p><strong>User:</strong> {selectedSeat.bags[0].user.name}</p>
                    <p><strong>Email:</strong> {selectedSeat.bags[0].user.email}</p>
                    <button onClick={() => setSelectedSeat(null)}>Close</button>
                </div>
            )}

            <section className={styles.bagsSection}>
                <div className={styles.bagsHeader}>
                    <h2>All Bags</h2>
                    <div className={styles.filters}>
                        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="all">All Status</option>
                            <option value="CHECKED_IN">Checked In</option>
                            <option value="CHECKED_OUT">Checked Out</option>
                        </select>
                        <input
                            type="text"
                            placeholder="Search by name or QR..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className={styles.bagsList}>
                    {bags.length === 0 ? (
                        <p className={styles.empty}>No bags found</p>
                    ) : (
                        bags.map(bag => (
                            <BagCard
                                key={bag.id}
                                bag={bag}
                                onCheckout={handleCheckout}
                            />
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}
