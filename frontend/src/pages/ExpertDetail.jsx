import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getExpertById, getExpertSlots } from '../api';
import { useExpertSocket } from '../useSocket';

export default function ExpertDetail() {
  const { id } = useParams();
  const [expert, setExpert] = useState(null);
  const [slotsByDate, setSlotsByDate] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshSlots = () => {
    if (!id) return;
    getExpertSlots(id)
      .then((data) => setSlotsByDate(data.slotsByDate || []))
      .catch(() => {});
  };

  useExpertSocket(id, (payload) => {
    setSlotsByDate((prev) =>
      prev
        .map((group) =>
          group.date === payload.date
            ? { ...group, slots: group.slots.filter((s) => s !== payload.timeSlot) }
            : group
        )
        .filter((group) => group.slots.length > 0)
    );
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([getExpertById(id), getExpertSlots(id)])
      .then(([expertData, slotsData]) => {
        if (!cancelled) {
          setExpert(expertData);
          setSlotsByDate(slotsData.slotsByDate || []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="expert-detail loading-state">
        <div className="loader" />
        <p>Loading expert...</p>
      </div>
    );
  }

  if (error || !expert) {
    return (
      <div className="expert-detail error-state">
        <p>{error || 'Expert not found'}</p>
        <Link to="/" className="btn btn-primary">Back to Experts</Link>
      </div>
    );
  }

  return (
    <div className="expert-detail">
      <div className="detail-card">
        <div className="detail-header">
          <div className="detail-avatar">{expert.name.charAt(0)}</div>
          <div className="detail-meta">
            <h1 className="detail-name">{expert.name}</h1>
            <span className="detail-category">{expert.category}</span>
            <p className="detail-experience">{expert.experience} experience</p>
            <div className="detail-rating">
              <svg viewBox="0 0 24 24" fill="currentColor" className="star">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span>{expert.rating}</span>
            </div>
          </div>
        </div>
        {expert.bio && <p className="detail-bio">{expert.bio}</p>}
      </div>

      <section className="slots-section">
        <h2 className="slots-title">
          <span className="slots-title-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
          Available time slots
        </h2>
        <p className="slots-hint">Slots update in real time when booked by others.</p>

        {slotsByDate.length === 0 ? (
          <p className="slots-empty">No available slots at the moment. Check back later.</p>
        ) : (
          <div className="slots-by-date">
            {slotsByDate.map((group) => (
              <div key={group.date} className="slot-group">
                <h3 className="slot-date">{formatDate(group.date)}</h3>
                <div className="slot-list">
                  {group.slots.map((time) => (
                    <Link
                      key={`${group.date}-${time}`}
                      to={`/expert/${id}/book?date=${group.date}&time=${encodeURIComponent(time)}`}
                      className="slot-chip"
                    >
                      {time}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="detail-actions">
        <Link to="/" className="btn btn-ghost">← Back to Experts</Link>
      </div>
    </div>
  );
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
}
