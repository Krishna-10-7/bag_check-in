import styles from './BagCard.module.css';

export default function BagCard({ bag, onCheckout }) {
    const formatTime = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className={`${styles.card} ${styles[bag.status.toLowerCase().replace('_', '')]}`}>
            <div className={styles.header}>
                <span className={styles.seatLabel}>{bag.seat?.label || 'N/A'}</span>
                <span className={`${styles.status} ${styles[bag.status.toLowerCase().replace('_', '')]}`}>
                    {bag.status.replace('_', ' ')}
                </span>
            </div>

            <div className={styles.userInfo}>
                <h3>{bag.user?.name || 'Unknown'}</h3>
                <p className={styles.email}>{bag.user?.email || '-'}</p>
                <p className={styles.phone}>{bag.user?.phone || '-'}</p>
            </div>

            <div className={styles.times}>
                <div className={styles.timeRow}>
                    <span>Check-in:</span>
                    <span>{formatTime(bag.inTime)}</span>
                </div>
                {bag.outTime && (
                    <div className={styles.timeRow}>
                        <span>Check-out:</span>
                        <span>{formatTime(bag.outTime)}</span>
                    </div>
                )}
            </div>

            {bag.status === 'CHECKED_IN' && onCheckout && (
                <button
                    className={styles.checkoutBtn}
                    onClick={() => onCheckout(bag)}
                >
                    Checkout Bag
                </button>
            )}
        </div>
    );
}
