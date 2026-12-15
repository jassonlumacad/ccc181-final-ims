import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { users } from '../data/mockData';
import { getPassword, setPassword } from '../data/authStore';
import { useLanguage } from '../i18n/LanguageContext';

const FIELDS = [
  { key: 'current', labelKey: 'pw.current', phKey: 'pw.phCurrent', autoComplete: 'current-password' },
  { key: 'next', labelKey: 'pw.next', phKey: 'pw.phNext', autoComplete: 'new-password' },
  { key: 'confirm', labelKey: 'pw.confirm', phKey: 'pw.phConfirm', autoComplete: 'new-password' },
];

export default function PatientChangePassword() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null') || {};
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({}); // values are translation keys
  const [saved, setSaved] = useState(false);

  const checks = [
    { labelKey: 'pw.req1', ok: form.next.length >= 8 },
    { labelKey: 'pw.req2', ok: /[A-Z]/.test(form.next) && /[a-z]/.test(form.next) },
    { labelKey: 'pw.req3', ok: /\d/.test(form.next) },
    { labelKey: 'pw.req4', ok: form.next.length > 0 && form.next !== form.current },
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
    if (!form.current) next.current = 'pw.errRequired';
    else if (form.current !== actual) next.current = 'pw.errCurrent';

    if (!form.next) next.next = 'pw.errRequired';
    else if (!checks.every((c) => c.ok)) next.next = 'pw.errRules';

    if (!form.confirm) next.confirm = 'pw.errRequired';
    else if (form.confirm !== form.next) next.confirm = 'pw.errMismatch';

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
      <h1 className="ps-page-title">{t('pw.title')}</h1>
      <p className="ps-page-sub">{t('pw.sub')}</p>

      {saved && <div className="profile-toast" role="status">{t('pw.saved')}</div>}

      <div className="ps-pw-grid">
        <form className="ps-card" onSubmit={handleSubmit} noValidate>
          {FIELDS.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={`pw-${f.key}`}>{t(f.labelKey)} <span className="ps-req">*</span></label>
              <input
                id={`pw-${f.key}`}
                className={`input ${errors[f.key] ? 'error' : ''}`}
                type="password"
                autoComplete={f.autoComplete}
                placeholder={t(f.phKey)}
                value={form[f.key]}
                onChange={update(f.key)}
              />
              {errors[f.key] && <div className="field-error">{t(errors[f.key])}</div>}
            </div>
          ))}

          <div className="ps-btn-row">
            <button type="submit" className="btn btn-primary">{t('pw.save')}</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/patient/dashboard')}>
              {t('common.cancel')}
            </button>
          </div>
        </form>

        <aside className="ps-card ps-req-card">
          <strong>{t('pw.reqTitle')}</strong>
          <ul className="ps-req-list">
            {checks.map((c) => (
              <li key={c.labelKey} className={c.ok ? 'ok' : ''}>
                <span className="ps-req-box" aria-hidden="true">{c.ok ? '✓' : ''}</span>
                {t(c.labelKey)}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}