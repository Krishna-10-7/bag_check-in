import Image from 'next/image';
import Link from 'next/link';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.main}>
      {/* Floating Character */}
      <div className={styles.floatingBird}>
        <Image
          src="/images/Red_Angry_Birds_Movie_Smile.webp"
          alt="Red Bird"
          width={150}
          height={150}
          priority
        />
      </div>

      <header className={styles.header}>
        <h1 className={styles.title}>Bag Check-in</h1>
        <p className={styles.subtitle}>Secure Storage System</p>
      </header>

      <div className={styles.cards}>
        <Link href="/scan" className={styles.card}>
          <div className={styles.cardIcon}>
            <Image src="/images/chuck.webp" alt="Check In" width={80} height={80} />
          </div>
          <h2>Check In</h2>
          <p>Scan QR to register a bag</p>
        </Link>

        <Link href="/checkout" className={styles.card}>
          <div className={styles.cardIcon}>
            <Image src="/images/bomb.webp" alt="Check Out" width={80} height={80} />
          </div>
          <h2>Check Out</h2>
          <p>Scan QR to retrieve a bag</p>
        </Link>

        <Link href="/dashboard" className={styles.card}>
          <div className={styles.cardIcon}>
            <Image src="/images/trio_bird.webp" alt="Dashboard" width={100} height={80} />
          </div>
          <h2>Dashboard</h2>
          <p>View all bags and seats</p>
        </Link>

        <Link href="/settings" className={styles.card}>
          <div className={styles.cardIcon}>
            <Image src="/images/Minion_Pig_Movie.webp" alt="Settings" width={80} height={80} />
          </div>
          <h2>Settings</h2>
          <p>Configure grid size</p>
        </Link>
      </div>

      {/* Decorative Pigs */}
      <div className={styles.pigDecor}>
        <Image
          src="/images/ABMovie_Minion_Pigs_Stack.webp"
          alt="Pigs"
          width={100}
          height={120}
        />
      </div>
    </div>
  );
}
