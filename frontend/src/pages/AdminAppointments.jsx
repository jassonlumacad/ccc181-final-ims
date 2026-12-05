import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import Icon from '../components/Icon';
import {
  getAllAppointments, updateAppointment, isSlotTaken, apptStamp,
  parseDate, toISODate, fromISODate, TIME_SLOTS, ACTIVE_STATUSES,
} from '../data/appointmentStore';
import { patientName } from '../data/patientLookup';
import '../admin-appointments.css';

const PURPOSES = [
  'Medical Consultation',
  'First Aid / Minor Injury',
  'Dental Service',
  'Freshman Health Examination',
  'Pre-employment Medical Clearance',
  'Other',
];

function inRange(dateStr, f) {
  if (f === 'all') return true;
  const d = parseDate(dateStr);
  if (!d) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (f === 'today') return d.getTime() === today.getTime();
  if (f === 'upcoming') return d >= today;
  if (f === 'week') {
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return d >= start && d <= end;
  }
  if (f === 'month') return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth();
  return true;
}

function SearchIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.5" y2="16.5" />
    </svg>
  );
}

export default function AdminAppointments() {
  const navigate = useNavigate();
  const location = useLocation();
  const [, setRev] = useState(0); // bump to re-read the saved data
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [dateF, setDateF] = useState('all');
  const [purpose, setPurpose] = useState('all');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ date: '', time: '', purpose: '' });
  const [err, setErr] = useState('');
  const [toast, setToast] = useState(location.state?.toast || null);

  // The toast arrives through the route state; clear it so a refresh doesn't show it again
  useEffect(() => {
    if (location.state?.toast) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const all = getAllAppointments();
  const purposeOptions = [...new Set([...PURPOSES, ...all.map((a) => a.purpose).filter(Boolean)])];
  const q = search.trim().toLowerCase();

  const rows = all
    .filter((a) => {
      // "All statuses" shows the active list; finished ones are found by picking their status
      if (status !== 'all' && a.status !== status) return false;
      if (purpose !== 'all' && a.purpose !== purpose) return false;
      if (!inRange(a.date, dateF)) return false;
      if (q && !`${patientName(a.email)} ${a.email}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => apptStamp(a) - apptStamp(b));

  const filtering = q || status !== 'all' || dateF !== 'all' || purpose !== 'all';

  function openEdit(a) {
    setEditing(a);
    setForm({ date: toISODate(a.date), time: a.time, purpose: a.purpose });
    setErr('');
  }

  function saveEdit(e) {
    e.preventDefault();
    if (!form.date) return setErr('Please select a date.');
    if (!form.time) return setErr('Please select a time.');
    if (!form.purpose) return setErr('Please select a purpose.');

    const dateStr = fromISODate(form.date);
    const changed = dateStr !== editing.date || form.time !== editing.time;
    if (changed && isSlotTaken(dateStr, form.time, editing)) {
      return setErr('That schedule is already taken. Please choose another.');
    }

    updateAppointment(editing.email, editing.id, { date: dateStr, time: form.time, purpose: form.purpose });
    setEditing(null);
    setRev((n) => n + 1);
    setToast({ title: 'Appointment updated successfully' });
    return undefined;
  }

  const timeOptions = editing && !TIME_SLOTS.includes(editing.time) ? [editing.time, ...TIME_SLOTS] : TIME_SLOTS;
  const editPurposes = editing && !purposeOptions.includes(editing.purpose) ? [editing.purpose, ...purposeOptions] : purposeOptions;

  return (
    <div>
      {toast && (
        <div className="appt-toast" role="status">
          <strong>{toast.title}</strong>
          {toast.text && <span>{toast.text}</span>}
        </div>
      )}

      <h1 className="admin-title">Appointment Management</h1>
      <p className="admin-subtitle">View and manage all patient appointments</p>

      <div className="appt-filters">
        <input
          className="input"
          type="search"
          placeholder="Search patient name..."
          aria-label="Search patient name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="No-Show">No-Show</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select className="input" aria-label="Filter by date" value={dateF} onChange={(e) => setDateF(e.target.value)}>
          <option value="all">All dates</option>
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="month">This month</option>
          <option value="upcoming">Upcoming</option>
        </select>
        <select className="input" aria-label="Filter by purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
          <option value="all">All purposes</option>
          {purposeOptions.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <div className="appt-empty">
            <div className="appt-empty-icon">{q ? <SearchIcon /> : <Icon name="calendar" size={24} />}</div>
            {q ? (
              <>
                <h3>No appointments found</h3>
                <p>No appointments match "{search.trim()}". Check the spelling or try a different patient name, date or purpose.</p>
              </>
            ) : filtering ? (
              <>
                <h3>No appointments found</h3>
                <p>No appointments match your filters. Try a different status, date or purpose.</p>
              </>
            ) : (
              <>
                <h3>No appointments today</h3>
                <p>There are no appointments scheduled for today. New patient bookings for today will appear here.</p>
              </>
            )}
          </div>
        ) : (
          <div className="appt-table-wrap">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={`${a.email}-${a.id}`}>
                    <td>{patientName(a.email)}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.purpose}</td>
                    <td>
                      <span className={`badge badge-${String(a.status).toLowerCase()}`}>{a.status}</span>
                    </td>
                    <td>
                      <div className="appt-actions">
                        <button
                          className="btn btn-outline"
                          onClick={() => navigate(`/admin/appointments/${encodeURIComponent(a.email)}/${a.id}`)}
                        >
                          View
                        </button>
                        <button className="btn btn-primary" onClick={() => openEdit(a)}>Update</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)}>
          <form onSubmit={saveEdit} noValidate>
            <h3 className="logout-title">Update Appointment</h3>
            <p className="logout-text" style={{ marginBottom: 14 }}>Edit the appointment information for this patient.</p>

            {err && <div className="alert-error" role="alert">{err}</div>}

            <div className="field">
              <label htmlFor="up-patient">Patient Name</label>
              <input id="up-patient" className="input" value={patientName(editing.email)} readOnly />
            </div>

            <div className="appt-row2">
              <div className="field">
                <label htmlFor="up-date">Appointment Date</label>
                <input
                  id="up-date"
                  className="input"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                />
              </div>
              <div className="field">
                <label htmlFor="up-time">Appointment Time</label>
                <select
                  id="up-time"
                  className="input"
                  value={form.time}
                  onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                >
                  {timeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="up-purpose">Purpose of Visit</label>
              <select
                id="up-purpose"
                className="input"
                value={form.purpose}
                onChange={(e) => setForm((f) => ({ ...f, purpose: e.target.value }))}
              >
                {editPurposes.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}