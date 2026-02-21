import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getExperts } from '../api';

const CATEGORIES = ['Career Coaching', 'Tech Mentorship', 'Leadership'];

export default function ExpertListing() {
  const [experts, setExperts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const params = { page, limit: 8 };
    if (search && search.trim()) params.search = search.trim();
    if (category && category.trim()) params.category = category.trim();
    getExperts(params)
      .then((data) => {
        if (!cancelled) {
          setExperts(Array.isArray(data?.experts) ? data.experts : []);
          setPagination(data?.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [page, search, category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
  };

  return (
    <div className="expert-listing">
      <div className="listing-header">
        <h1 className="listing-title">Find Your Expert</h1>
        <p className="listing-subtitle">Book a session with industry leaders. Real-time availability.</p>
      </div>

      <form onSubmit={handleSearchSubmit} className="listing-filters">
        <div className="search-wrap">
          <span className="search-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="category-select"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {error && (
        <div className="listing-error">
          <span className="error-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
          </span>
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="listing-loading">
          <div className="loader" />
          <p>Loading experts...</p>
        </div>
      )}

      {!loading && !error && experts.length === 0 && (
        <div className="listing-empty">
          <p>No experts found. Try different search or filters.</p>
        </div>
      )}

      {!loading && !error && experts.length > 0 && (
        <>
          <div className="expert-grid">
            {experts.map((expert) => (
              <Link
                key={expert._id}
                to={`/expert/${expert._id}`}
                className="expert-card"
              >
                <div className="expert-card-avatar">
                  <span>{expert.name.charAt(0)}</span>
                </div>
                <div className="expert-card-body">
                  <h3 className="expert-card-name">{expert.name}</h3>
                  <span className="expert-card-category">{expert.category}</span>
                  <p className="expert-card-experience">{expert.experience} experience</p>
                  <div className="expert-card-rating">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="star">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span>{expert.rating}</span>
                  </div>
                </div>
                <span className="expert-card-arrow">→</span>
              </Link>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
