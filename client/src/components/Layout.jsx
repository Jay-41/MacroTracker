import { NavLink } from 'react-router-dom';
import styles from '../styles/Layout.module.css';

const links = [
  { to: '/', icon: '⊙', label: 'Dashboard' },
  { to: '/log', icon: '＋', label: 'Food Log' },
  { to: '/goals', icon: '◎', label: 'Goals' },
  { to: '/progress', icon: '▦', label: 'Progress' },
];

export default function Layout({ children }) {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>Macro<span>Track</span></div>
        <nav className={styles.nav}>
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
            >
              <span className={styles.navIcon}>{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className={styles.main}>{children}</main>

      <nav className={styles.bottomTabs}>
        <div className={styles.tabsInner}>
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}
            >
              <span className={styles.tabIcon}>{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
