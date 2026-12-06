import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAppointments, toTime } from '../data/appointmentStore';
import { getDocuments } from '../data/documentsData';
import { users } from '../data/mockData';
import { getPassword, setPassword } from '../data/authStore';
import EyeIcon from '../components/EyeIcon';
import '../admin-password.css';

function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}

// 1 -> "1st Year", 2 -> "2nd Year" ... (text like "3rd Year" is left as is)
function formatYear(y) {
  if (y === undefined || y === null || y === '') return '';
  const s = String(y).trim();
  if (!/^\d+$/.test(s)) return s;
  const n = Number(s);
  const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
  return `${n}${suffix} Year`;
}

// Editable fields, saved onto the logged-in user in localStorage
const PERSONAL_FIELDS = [
  { key: 'phone', label: 'Phone', type: 'tel', placeholder: '09XX XXX XXXX' },
  { key: 'birthdate', label: 'Birthdate', type: 'date' },
  { key: 'sex', label: 'Sex', type: 'select', options: ['Male', 'Female', 'Prefer not to say'] },
  { key: 'address', label: 'Address', type: 'text', placeholder: 'Street, Barangay, City' },
];

const HEALTH_FIELDS = [
  {
    key: 'bloodType',
    label: 'Blood type',
    type: 'select',
    options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  },
  { key: 'allergies', label: 'Allergies', type: 'text', placeholder: 'e.g. Penicillin, peanuts' },
  { key: 'emergencyName', label: 'Emergency contact', type: 'text', placeholder: 'Full name' },
  { key: 'emergencyPhone', label: 'Emergency phone', type: 'tel', placeholder: '09XX XXX XXXX' },
];

const ALL_FIELDS = [...PERSONAL_FIELDS, ...HEALTH_FIELDS];

// Change password block
const PW_REQUIRED = 'This field is required.';

const PW_FIELDS = [
  { key: 'current', label: 'Current Password', placeholder: 'Enter current password', autoComplete: 'current-password' },
  { key: 'next', label: 'New Password', placeholder: 'Enter new password', autoComplete: 'new-password' },
  { key: 'confirm', label: 'Confirm Password', placeholder: 'Re-enter new password', autoComplete: 'new-password' },
];

function readValue(user, key) {
  if (key === 'phone') return user.phone || user.contactNumber || '';
  if (key === 'birthdate') return user.birthdate || user.birthDate || '';
  return user[key] || '';
}

function formatDisplay(key, value) {
  if (!value) return '';
  if (key === 'birthdate') {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
  }
  return value;
}

function InfoGrid({ fields, user, editing, form, onChange }) {
  return (
    <div className="info-grid">
      {fields.map((f) => {
        const value = readValue(user, f.key);
        return (
          <div className="info-item" key={f.key}>
            <label className="info-label" htmlFor={`pf-${f.key}`}>{f.label}</label>
            {editing ? (
              f.type === 'select' ? (
                <select
                  id={`pf-${f.key}`}
                  className="info-input"
                  value={form[f.key] || ''}
                  onChange={(e) => onChange(f.key, e.target.value)}
                >
                  <option value="">Select…</option>
                  {f.options.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  id={`pf-${f.key}`}
                  className="info-input"
                  type={f.type}
                  placeholder={f.placeholder}
                  value={form[f.key] || ''}
                  onChange={(e) => onChange(f.key, e.target.value)}
                />
              )
            ) : (
              <div className={`info-value ${value ? '' : 'is-empty'}`}>
                {formatDisplay(f.key, value) || 'Not set'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function PatientProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null') || {});
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saved, setSaved] = useState(false);

  // Change password block
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaved, setPwSaved] = useState(false);

  // Show/hide password (eye icon): one true/false value per field
  const [pwVisible, setPwVisible] = useState({ current: false, next: false, confirm: false });
  const togglePw = (key) => setPwVisible((v) => ({ ...v, [key]: !v[key] }));

  const pwChecks = [
    { label: 'At least 8 characters', ok: pwForm.next.length >= 8 },
    { label: 'One uppercase and one lowercase letter', ok: /[A-Z]/.test(pwForm.next) && /[a-z]/.test(pwForm.next) },
    { label: 'At least one number', ok: /\d/.test(pwForm.next) },
    { label: 'Different from your current password', ok: pwForm.next.length > 0 && pwForm.next !== pwForm.current },
  ];

  const updatePw = (key) => (e) => {
    setPwForm((f) => ({ ...f, [key]: e.target.value }));
    setPwErrors((er) => ({ ...er, [key]: '' }));
  };

  function closePw() {
    setPwOpen(false);
    setPwForm({ current: '', next: '', confirm: '' });
    setPwErrors({});
    setPwVisible({ current: false, next: false, confirm: false });
  }

  function submitPw(e) {
    e.preventDefault();
    const email = (user.email || '').toLowerCase();

    // Find the account's original password: demo users (mockData) or registered users
    const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const base = users.find((u) => u.email.toLowerCase() === email);
    const regUser = registered.find((u) => u.email.toLowerCase() === email);
    const original = base?.password ?? regUser?.password ?? user.password ?? '';
    const actual = getPassword(email, original);

    const next = {};
    if (!pwForm.current) next.current = PW_REQUIRED;
    else if (pwForm.current !== actual) next.current = 'Current password is incorrect.';

    if (!pwForm.next) next.next = PW_REQUIRED;
    else if (!pwChecks.every((c) => c.ok)) next.next = 'Password does not meet requirements.';

    if (!pwForm.confirm) next.confirm = PW_REQUIRED;
    else if (pwForm.confirm !== pwForm.next) next.confirm = 'Password confirmation does not match.';

    setPwErrors(next);
    if (Object.keys(next).length > 0) return;

    // Save in authStore (used for demo accounts)
    setPassword(email, pwForm.next);

    // Also update the registered account so login works with the new password
    if (regUser) {
      const updated = registered.map((u) =>
        u.email.toLowerCase() === email ? { ...u, password: pwForm.next } : u
      );
      localStorage.setItem('registeredUsers', JSON.stringify(updated));
    }

    closePw();
    setPwSaved(true);
    setTimeout(() => setPwSaved(false), 3500);
  }

  // Registered accounts store the name as "Last, First M." (the demo account uses "First Last")
  const hasComma = user.name?.includes(',');
  const [commaLast, commaRest] = hasComma ? user.name.split(/,(.+)/) : [];
  const firstName = user.firstName || (hasComma ? commaRest?.trim().split(' ')[0] : user.name?.split(' ')[0]) || 'Patient';
  const lastName =
    user.lastName || (hasComma ? commaLast.trim() : user.name?.split(' ').slice(1).pop()) || '';
  const fullName = hasComma
    ? `${commaRest.trim()} ${commaLast.trim()}`
    : user.name || [user.firstName, user.lastName].filter(Boolean).join(' ') || firstName;
  const initials = ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || 'P';

  const isEmployee = user.userType === 'Employee';
  const course = user.course || user.program;
  const year = formatYear(user.yearLevel || user.year);
  const idNumber = user.idNumber || user.studentId;
  const department = user.department;
  const position = user.position;
  const subtitle = isEmployee
    ? [position, department].filter(Boolean).join(' · ')
    : [course, year].filter(Boolean).join(' · ');

  // Appointments + documents (same sources as the dashboard, history and documents pages)
  const all = getAppointments();
  const sorted = [...all].sort((a, b) => toTime(b) - toTime(a));
  const stats = {
    total: all.length,
    completed: all.filter((a) => a.status === 'Completed').length,
    upcoming: all.filter((a) => a.status === 'Confirmed' || a.status === 'Pending').length,
    cancelled: all.filter((a) => a.status === 'Cancelled').length,
  };
  const history = sorted.slice(0, 5);
  const documents = getDocuments();

  function startEdit() {
    const initial = {};
    ALL_FIELDS.forEach((f) => { initial[f.key] = readValue(user, f.key); });
    setForm(initial);
    setSaved(false);
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
  }

  function saveEdit() {
    const updated = { ...user, ...form };
    localStorage.setItem('user', JSON.stringify(updated));
    setUser(updated);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleChange(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <div className="page page-wide">
      {/* Header card */}
      <div className="hero profile-hero">
        <div className="hero-avatar" aria-hidden="true">{initials}</div>
        <div className="hero-text">
          <h2 className="welcome">{fullName}</h2>
          {user.email && <p className="hero-meta">{user.email}</p>}
          {subtitle && <p className="hero-sub">{subtitle}</p>}
        </div>
        <div className="profile-actions">
          {editing ? (
            <>
              <button className="btn btn-outline" onClick={cancelEdit}>Cancel</button>
              <button className="btn btn-primary" onClick={saveEdit}>Save changes</button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={startEdit}>Edit profile</button>
          )}
        </div>
      </div>

      {saved && <div className="profile-toast" role="status">Profile updated.</div>}
      {pwSaved && <div className="profile-toast" role="status">Password changed successfully.</div>}

      {/* Visit summary */}
      <div className="stat-grid">
        <div className="card stat-card">
          <span className="stat-num">{stats.total}</span>
          <span className="stat-label">Total visits</span>
        </div>
        <div className="card stat-card">
          <span className="stat-num">{stats.completed}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="card stat-card">
          <span className="stat-num">{stats.upcoming}</span>
          <span className="stat-label">Upcoming</span>
        </div>
        <div className="card stat-card">
          <span className="stat-num">{stats.cancelled}</span>
          <span className="stat-label">Cancelled</span>
        </div>
      </div>

      <div className="profile-grid">
        {/* Left column: information */}
        <div className="profile-col">
          <div className="card">
            <div className="card-row"><strong>Personal information</strong></div>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Full name</span>
                <div className="info-value">{fullName}</div>
              </div>
              <div className="info-item">
                <span className="info-label">Email</span>
                <div className="info-value">{user.email || 'Not set'}</div>
              </div>
              {idNumber && (
                <div className="info-item">
                  <span className="info-label">{isEmployee ? 'Employee ID' : 'Student ID'}</span>
                  <div className="info-value">{idNumber}</div>
                </div>
              )}
              {user.userType && (
                <div className="info-item">
                  <span className="info-label">Patient type</span>
                  <div className="info-value">{user.userType}</div>
                </div>
              )}
              {!isEmployee && course && (
                <div className="info-item">
                  <span className="info-label">Course</span>
                  <div className="info-value">{course}</div>
                </div>
              )}
              {!isEmployee && year && (
                <div className="info-item">
                  <span className="info-label">Year level</span>
                  <div className="info-value">{year}</div>
                </div>
              )}
              {isEmployee && department && (
                <div className="info-item">
                  <span className="info-label">Department / Office</span>
                  <div className="info-value">{department}</div>
                </div>
              )}
              {isEmployee && position && (
                <div className="info-item">
                  <span className="info-label">Position</span>
                  <div className="info-value">{position}</div>
                </div>
              )}
            </div>
            <InfoGrid
              fields={PERSONAL_FIELDS}
              user={user}
              editing={editing}
              form={form}
              onChange={handleChange}
            />
          </div>

          {/* Change password */}
          <div className="card">
            <div className="card-row">
              <strong>Change password</strong>
              {!pwOpen && (
                <button className="btn btn-outline" onClick={() => setPwOpen(true)}>
                  Change password
                </button>
              )}
            </div>

            {!pwOpen ? (
              <p className="muted-small">Update your password to keep your account secure.</p>
            ) : (
              <form onSubmit={submitPw} noValidate>
                {PW_FIELDS.map((f) => (
                  <div className="field" key={f.key}>
                    <label htmlFor={`pwp-${f.key}`}>{f.label} <span className="req">*</span></label>
                    <div className="pw-input-wrap">
                      <input
                        id={`pwp-${f.key}`}
                        className={`input ${pwErrors[f.key] ? 'error' : ''}`}
                        type={pwVisible[f.key] ? 'text' : 'password'}
                        autoComplete={f.autoComplete}
                        placeholder={f.placeholder}
                        value={pwForm[f.key]}
                        onChange={updatePw(f.key)}
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        onClick={() => togglePw(f.key)}
                        aria-label={pwVisible[f.key] ? `Hide ${f.label}` : `Show ${f.label}`}
                      >
                        <EyeIcon off={pwVisible[f.key]} />
                      </button>
                    </div>
                    {pwErrors[f.key] && <div className="field-error">{pwErrors[f.key]}</div>}
                  </div>
                ))}

                <ul className="pw-req">
                  {pwChecks.map((c) => (
                    <li key={c.label} className={c.ok ? 'ok' : ''}>
                      <span className="pw-dot" aria-hidden="true">{c.ok ? '✓' : ''}</span>
                      {c.label}
                    </li>
                  ))}
                </ul>

                <div className="pw-actions">
                  <button type="submit" className="btn btn-primary">Save Password</button>
                  <button type="button" className="btn btn-outline" onClick={closePw}>Cancel</button>
                </div>
              </form>
            )}
          </div>

          <div className="card">
            <div className="card-row"><strong>Health information</strong></div>
            <InfoGrid
              fields={HEALTH_FIELDS}
              user={user}
              editing={editing}
              form={form}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Right column: visits + documents */}
        <div className="profile-col">
          <div className="card">
            <div className="card-row">
              <strong>Visit history</strong>
              <Link to="/patient/history" className="link">View all</Link>
            </div>
            {history.length === 0 ? (
              <div className="empty">
                <p className="muted-small">No visits yet.</p>
                <button className="btn btn-outline" onClick={() => navigate('/patient/book')}>
                  Book an Appointment
                </button>
              </div>
            ) : (
              <table className="recent-table">
                <thead>
                  <tr>
                    <th>Purpose</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((a) => (
                    <tr key={a.id}>
                      <td>{a.purpose}</td>
                      <td>{a.date}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <div className="card-row">
              <strong>Medical documents ({documents.length})</strong>
              <Link to="/patient/documents" className="link">View all</Link>
            </div>
            {documents.length === 0 ? (
              <p className="muted-small">No documents yet.</p>
            ) : (
              <ul className="doc-list">
                {documents.slice(0, 3).map((d) => (
                  <li key={d.id} className="doc-item">
                    <div>
                      <div className="bold">{d.title}</div>
                      <div className="muted-small">{d.description}</div>
                    </div>
                    <span className="muted-small">{d.issued}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}