import { Link, useLocation } from 'react-router-dom';

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="layout">
      <div className="floating-shapes" aria-hidden="true">
        <div className="shape shape-1" />
        <div className="shape shape-2 blob" />
        <div className="shape shape-3" />
        <div className="shape shape-4 blob" />
        <div className="shape shape-5" />
        <div className="shape shape-6 blob" />
        <div className="shape shape-7" />
        <div className="shape shape-8 blob" />
        <div className="shape shape-9" />
        <div className="shape shape-10 blob" />
      </div>
      <header className="header">
        <Link to="/" className="logo">
          <span className="logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          </span>
          <span className="logo-text">ExpertBook</span>
        </Link>
        <nav className="nav">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Experts</Link>
          <Link to="/my-bookings" className={location.pathname === '/my-bookings' ? 'active' : ''}>My Bookings</Link>
        </nav>
      </header>
      <main className="main">{children}</main>
      <footer className="footer">
        <p>Made with love by Manya Shukla © 2026</p>
        <p className="footer-tech">Built with React · Vite · Node.js · Express · MongoDB · Socket.io</p>
        <p className="footer-contact">
          <a href="mailto:shuklamanya99@gmail.com">shuklamanya99@gmail.com</a>
          {' · '}
          <a href="tel:+918005586588">8005586588</a>
        </p>
        <div className="footer-links">
          <a href="https://github.com/MANYA-SHUKLA?tab=repositories" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://manya-shukla.vercel.app/" target="_blank" rel="noopener noreferrer">Portfolio 1</a>
          <a href="https://manyashukla.vercel.app" target="_blank" rel="noopener noreferrer">Portfolio 2</a>
          <a href="https://shuklamanya.vercel.app" target="_blank" rel="noopener noreferrer">Portfolio 3</a>
          <a href="https://www.linkedin.com/in/manya-shukla-326724292" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </footer>
    </div>
  );
}
