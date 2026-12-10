import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getMedicines, getStatus, formatExpiry, CATEGORIES } from '../data/medicineStore';
import '../admin-appointments.css';
import '../admin-patients.css';
import '../admin-medicines.css';

const STATUSES = ['In Stock', 'Low Stock', 'Out of Stock', 'Expiring Soon', 'Expired'];

export default function AdminMedicines() {
  const navigate = useNavigate();
  const location = useLocation();
  const [medicines] = useState(() => getMedicines().filter((m) => m.active !== false));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [toast, setToast] = useState(location.state?.toast || '');

  // Clear the message from the browser history so it doesn't come back on refresh
  useEffect(() => {
    if (location.state?.toast) navigate(location.pathname, { replace: true, state: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The green message disappears by itself
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const q = search.trim().toLowerCase();
  const rows = medicines.filter((m) => {
    if (category !== 'all' && m.category !== category) return false;
    if (status !== 'all' && getStatus(m) !== status) return false;
    if (q && !`${m.name} ${m.genericName}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div>
      {toast && (
        <div className="appt-toast" role="status">
          <strong>{toast}</strong>
        </div>
      )}

      <div className="pt-head">
        <div>
          <h1 className="admin-title">Medicine Inventory</h1>
          <p className="admin-subtitle">Medicine list, stock quantity, unit and expiry date</p>
        </div>
        <div className="mm-head-actions">
          <button className="btn btn-outline" onClick={() => navigate('/admin/medicines/issue')}>
            Issue Medicine
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/admin/medicines/new')}>
            + Add Medicine
          </button>
        </div>
      </div>

      <div className="pt-filters mm-filters">
        <input
          className="input"
          type="search"
          placeholder="Search medicine..."
          aria-label="Search medicine"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input"
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          className="input"
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <div className="pt-empty">
            <h3>No medicine records found.</h3>
            <p>There are no records to display.</p>
          </div>
        ) : (
          <div className="pt-table-wrap">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Unit</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => {
                  const s = getStatus(m);
                  return (
                    <tr key={m.id}>
                      <td>{m.name}</td>
                      <td>{m.category}</td>
                      <td>{m.quantity}</td>
                      <td>{m.unit}</td>
                      <td>{formatExpiry(m.expiryDate)}</td>
                      <td>
                        <span className={`mm-badge mm-${s.toLowerCase().replace(/\s+/g, '-')}`}>{s}</span>
                      </td>
                      <td>
                        <div className="pt-actions">
                          <button
                            className="btn btn-outline"
                            onClick={() => navigate(`/admin/medicines/${m.id}/edit`)}
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="pt-footer">Showing {rows.length} of {medicines.length}</p>
    </div>
  );
}