import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { getExpertById, getExpertSlots, createBooking } from '../api';

export default function Booking() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const dateParam = searchParams.get('date');
  const timeParam = searchParams.get('time');

  const [expert, setExpert] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    date: dateParam || '',
    timeSlot: timeParam || '',
    notes: '',
  });

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([getExpertById(id), getExpertSlots(id)])
      .then(([expertData, slotsData]) => {
        if (!cancelled) {
          setExpert(expertData);
          const flat = (slotsData.slotsByDate || []).flatMap((g) =>
            g.slots.map((time) => ({ date: g.date, time }))
          );
          setAvailableSlots(flat);
          if (dateParam && timeParam) {
            setForm((f) => ({ ...f, date: dateParam, timeSlot: timeParam }));
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id, dateParam, timeParam]);

  const isSlotBooked = (date, time) => {
    return !availableSlots.some((s) => s.date === date && s.time === time);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormError('');
  };

  const validate = () => {
    if (!form.customerName.trim()) return 'Name is required';
    if (!form.email.trim()) return 'Email is required';
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(form.email)) return 'Please enter a valid email';
    if (!form.phone.trim()) return 'Phone is required';
    if (!form.date) return 'Please select a date';
    if (!form.timeSlot) return 'Please select a time slot';
    if (isSlotBooked(form.date, form.timeSlot)) return 'This slot has been booked. Please choose another.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setFormError(err);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await createBooking({
        expertId: id,
        date: form.date,
        timeSlot: form.timeSlot,
        customerName: form.customerName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        notes: form.notes.trim(),
      });
      setSuccess(true);
    } catch (err) {
      setFormError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="booking-page loading-state">
        <div className="loader" />
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !expert) {
    return (
      <div className="booking-page error-state">
        <p>{error || 'Expert not found'}</p>
        <Link to="/" className="btn btn-primary">Back to Experts</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="booking-page success-state">
        <div className="success-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h2>Booking confirmed</h2>
        <p>Your session with {expert.name} is scheduled. Check My Bookings for details.</p>
        <div className="success-actions">
          <Link to="/my-bookings" className="btn btn-primary">My Bookings</Link>
          <Link to="/" className="btn btn-ghost">Browse Experts</Link>
        </div>
      </div>
    );
  }

  const slotsByDate = availableSlots.reduce((acc, { date, time }) => {
    if (!acc[date]) acc[date] = [];
    acc[date].push(time);
    return acc;
  }, {});
  const dates = Object.keys(slotsByDate).sort();

  return (
    <div className="booking-page">
      <div className="booking-header">
        <h1>Book a session</h1>
        <p>with {expert.name}</p>
      </div>

      <form onSubmit={handleSubmit} className="booking-form">
        {formError && (
          <div className="form-error">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            <span>{formError}</span>
          </div>
        )}

        <div className="form-row">
          <label htmlFor="customerName">Name *</label>
          <input
            id="customerName"
            name="customerName"
            type="text"
            value={form.customerName}
            onChange={handleChange}
            placeholder="Your full name"
            required
          />
        </div>
        <div className="form-row">
          <label htmlFor="email">Email *</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="shuklamanya99@gmail.com"
            required
          />
        </div>
        <div className="form-row">
          <label htmlFor="phone">Phone *</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Your phone number"
            required
          />
        </div>

        <div className="form-row">
          <label>Date *</label>
          <select
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          >
            <option value="">Select date</option>
            {dates.map((d) => (
              <option key={d} value={d}>{new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>Time slot *</label>
          <div className="time-slots">
            {form.date &&
              (slotsByDate[form.date] || []).map((time) => {
                const booked = isSlotBooked(form.date, time);
                return (
                  <button
                    key={time}
                    type="button"
                    className={`time-slot-btn ${form.timeSlot === time ? 'selected' : ''} ${booked ? 'booked' : ''}`}
                    disabled={booked}
                    onClick={() => !booked && setForm((f) => ({ ...f, timeSlot: time }))}
                  >
                    {time}
                    {booked && ' (Booked)'}
                  </button>
                );
              })}
            {form.date && (!slotsByDate[form.date] || slotsByDate[form.date].length === 0) && (
              <span className="no-slots">No slots left for this date.</span>
            )}
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Any notes for the expert..."
            rows={3}
          />
        </div>

        <div className="form-actions">
          <Link to={`/expert/${id}`} className="btn btn-ghost">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      </form>
    </div>
  );
}
