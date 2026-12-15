import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { users } from '../data/mockData';
import { getPassword, setPassword } from '../data/authStore';

const REQUIRED = 'This field is required.';

const FIELDS = [
  { key: 'current', label: 'Current Password', placeholder: 'Enter current password', autoComplete: 'current-password' },
  { key: 'next', label: 'New Password', placeholder: 'Enter new password', autoComplete: 'new-password' },
  { key: 'confirm', label: 'Confirm Password', placeholder: 'Re-enter new password', autoComplete: 'new-password' },
];

export default function PatientChangePassword() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null') || {};
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const checks = [
    { label: 'At least 8 characters', ok: form.next.length >= 8 },
    { label: 'One uppercase and one lowercase letter', ok: /[A-Z]/.test(form.next) && /[a-z]/.test(form.next) },
    { label: 'At least one number', ok: /\d/.test(form.next) },
    { label: 'Different from your current password', ok: form.next.length > 0 && form.next !== form.current },
  ];

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: '' }));
  };

  function handleSubmit(e) {
    e.preventDefault();
    const email = (user.email || '').toLowerCase();

    // The account's original password: demo users (mockData) or registered users
    let registered = [];
    try {
      registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    } catch {
      registered = [];
    }
    const base = users.find((u) => u.email.toLowerCase() === email);
    const regUser = registered.find((u) => u.email.toLowerCase() === email);
    const original = base?.password ?? regUser?.password ?? user.password ?? '';
    const actual = getPassword(email, original);

    const next = {};
    if (!form.current) next.current = REQUIRED;
    else if (form.current !== actual) next.current = 'Current password is incorrect.';

    if (!form.next) next.next = REQUIRED;
    else if (!checks.every((c) => c.ok)) next.next = 'Password does not meet requirements.';

    if (!form.confirm) next.confirm = REQUIRED;
    else if (form.confirm !== form.next) next.confirm = 'Password confirmation does not match.';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setPassword(email, form.next);
    if (regUser) {
      const updated = registered.map((u) =>
        u.email.toLowerCase() === email ? { ...u, password: form.next } : u
      );
      localStorage.setItem('registeredUsers', JSON.stringify(updated));
    }

    setForm({ current: '', next: '', confirm: '' });
    setSaved(true);
    setTimeout(() => setSaved(false), 3500);
  }

  return (
    <div className="page">
      <h1 className="ps-page-title">Change Password</h1>
      <p className="ps-page-sub">Update your password to keep your account secure</p>

      {saved && <div className="profile-toast" role="status">Password changed successfully.</div>}

      <div className="ps-pw-grid">
        <form className="ps-card" onSubmit={handleSubmit} noValidate>
          {FIELDS.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={`pw-${f.key}`}>{f.label} <span className="ps-req">*</span></label>
              <input
                id={`pw-${f.key}`}
                className={`input ${errors[f.key] ? 'error' : ''}`}
                type="password"
                autoComplete={f.autoComplete}
                placeholder={f.placeholder}
                value={form[f.key]}
                onChange={update(f.key)}
              />
              {errors[f.key] && <div className="field-error">{errors[f.key]}</div>}
            </div>
          ))}

          <div className="ps-btn-row">
            <button type="submit" className="btn btn-primary">Save Password</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/patient/dashboard')}>
              Cancel
            </button>
          </div>
        </form>

        <aside className="ps-card ps-req-card">
          <strong>Password requirements</strong>
          <ul className="ps-req-list">
            {checks.map((c) => (
              <li key={c.label} className={c.ok ? 'ok' : ''}>
                <span className="ps-req-box" aria-hidden="true">{c.ok ? '✓' : ''}</span>
                {c.label}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}