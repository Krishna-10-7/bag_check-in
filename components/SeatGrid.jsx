'use client';

import styles from './SeatGrid.module.css';

export default function SeatGrid({ seats, gridConfig, onSeatClick }) {
    if (!seats || seats.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No seats configured. Please initialize the grid.</p>
            </div>
        );
    }

    // Organize seats by row
    const rows = {};
    seats.forEach(seat => {
        if (!rows[seat.row]) {
            rows[seat.row] = [];
        }
        rows[seat.row].push(seat);
    });

    // Sort columns in each row
    Object.keys(rows).forEach(row => {
        rows[row].sort((a, b) => a.column - b.column);
    });

    const sortedRowKeys = Object.keys(rows).sort((a, b) => Number(a) - Number(b));

    return (
        <div className={styles.gridContainer}>
            <div className={styles.legend}>
                <span className={`${styles.legendItem} ${styles.available}`}>Available</span>
                <span className={`${styles.legendItem} ${styles.occupied}`}>Occupied</span>
            </div>
            <div className={styles.grid}>
                {sortedRowKeys.map(rowNum => (
                    <div key={rowNum} className={styles.row}>
                        <span className={styles.rowLabel}>R{rowNum}</span>
                        {rows[rowNum].map(seat => (
                            <div
                                key={seat.id}
                                className={`${styles.seat} ${styles[seat.status.toLowerCase()]}`}
                                onClick={() => onSeatClick && onSeatClick(seat)}
                                title={`${seat.label} - ${seat.status}${seat.bags && seat.bags.length > 0 ? ` (${seat.bags[0].user.name})` : ''}`}
                            >
                                <span className={styles.seatLabel}>{seat.column}</span>
                                {seat.bags && seat.bags.length > 0 && (
                                    <span className={styles.userInitial}>
                                        {seat.bags[0].user.name.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
