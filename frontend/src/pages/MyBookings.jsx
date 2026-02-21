import { useState, useEffect } from 'react';
import { getBookingsByEmail } from '../api';

const STATUS_CONFIG = {
  pending: { label: 'Pending', class: 'status-pending' },
  confirmed: { label: 'Confirmed', class: 'status-confirmed' },
  completed: { label: 'Completed', class: 'status-completed' },
  cancelled: { label: 'Cancelled', class: 'status-cancelled' },
};

export default function MyBookings() {
  const [email, setEmail] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('Please enter your email');
      return;
    }
    setError(null);
    setSearchEmail(trimmed);
    setSearched(true);
    setLoading(true);
    getBookingsByEmail(trimmed)
      .then((data) => {
        setBookings(data.bookings || []);
      })
      .catch((err) => {
        setBookings([]);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="my-bookings">
      <div className="bookings-header">
        <h1 className="bookings-title">My Bookings</h1>
        <p className="bookings-subtitle">Enter your email to view your sessions</p>
      </div>

      <form onSubmit={handleSearch} className="bookings-search">
        <div className="search-input-wrap">
          <span className="input-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </span>
          <input
            type="email"
            placeholder="shuklamanya99@gmail.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(null); }}
          />
        </div>
        <button type="submit" className="btn btn-primary">Find my bookings</button>
      </form>

      {error && (
        <div className="bookings-error">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="bookings-loading">
          <div className="loader" />
          <p>Loading bookings...</p>
        </div>
      )}

      {searched && !loading && !error && (
        <>
          {bookings.length === 0 ? (
            <div className="bookings-empty">
              <div className="empty-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <p>No bookings found for this email.</p>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.map((b) => {
                const statusInfo = STATUS_CONFIG[b.status] || STATUS_CONFIG.pending;
                return (
                  <div key={b._id} className="booking-card">
                    <div className="booking-card-main">
                      <h3 className="booking-expert">{b.expertName}</h3>
                      <p className="booking-datetime">
                        <span className="booking-date">{formatDate(b.date)}</span>
                        <span className="booking-time">{b.timeSlot}</span>
                      </p>
                      <p className="booking-contact">{b.customerName} · {b.email}</p>
                    </div>
                    <span className={`booking-status ${statusInfo.class}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
