import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { users } from '../data/mockData';
import { getPassword, setPassword } from '../data/authStore';
import '../admin-password.css';

const REQUIRED = 'This field is required.';

const FIELDS = [
  { key: 'current', label: 'Current Password', placeholder: 'Enter current password', autoComplete: 'current-password' },
  { key: 'next', label: 'New Password', placeholder: 'Enter new password', autoComplete: 'new-password' },
  { key: 'confirm', label: 'Confirm Password', placeholder: 'Re-enter new password', autoComplete: 'new-password' },
];

function loggedInEmail() {
  try {
    return JSON.parse(localStorage.getItem('user'))?.email || '';
  } catch {
    return '';
  }
}

export default function AdminChangePassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(false);

  // Hide the success toast after a few seconds
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(false), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Requirements tick off live as the admin types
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
    const email = loggedInEmail();
    const base = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    const actual = getPassword(email, base?.password ?? '');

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
    setForm({ current: '', next: '', confirm: '' });
    setToast(true);
  }

  return (
    <div>
      {toast && <div className="pw-toast" role="status">Password changed successfully.</div>}

      <h1 className="admin-title">Change Password</h1>
      <p className="admin-subtitle">Update your assigned password to keep your account secure</p>

      <div className="pw-layout">
        <form className="card pw-form" onSubmit={handleSubmit} noValidate>
          {FIELDS.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={`pw-${f.key}`}>{f.label} <span className="req">*</span></label>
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

          <div className="pw-actions">
            <button type="submit" className="btn btn-primary">Save Password</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/admin/dashboard')}>
              Cancel
            </button>
          </div>
        </form>

        <div className="card">
          <h2 className="admin-card-title">Password requirements</h2>
          <ul className="pw-req">
            {checks.map((c) => (
              <li key={c.label} className={c.ok ? 'ok' : ''}>
                <span className="pw-dot" aria-hidden="true">{c.ok ? '✓' : ''}</span>
                {c.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}