const BASE = `${import.meta.env.VITE_SERVER_ORIGIN || 'http://localhost:5001'}/api`;

export async function getExperts(params = {}) {
  // Only include defined, non-empty params so we never send "undefined" as a string
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null && v !== '')
  );
  const q = new URLSearchParams(clean).toString();
  const res = await fetch(`${BASE}/experts${q ? `?${q}` : ''}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Failed to fetch experts');
  }
  return res.json();
}

export async function getExpertById(id) {
  const res = await fetch(`${BASE}/experts/${id}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Expert not found');
  }
  return res.json();
}

export async function getExpertSlots(id) {
  const res = await fetch(`${BASE}/experts/${id}/slots`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Failed to fetch slots');
  }
  return res.json();
}

export async function createBooking(body) {
  const res = await fetch(`${BASE}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Booking failed');
  return data;
}

export async function getBookingsByEmail(email) {
  const res = await fetch(`${BASE}/bookings?email=${encodeURIComponent(email)}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Failed to fetch bookings');
  }
  return res.json();
}

export async function updateBookingStatus(id, status) {
  const res = await fetch(`${BASE}/bookings/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Update failed');
  return data;
}
