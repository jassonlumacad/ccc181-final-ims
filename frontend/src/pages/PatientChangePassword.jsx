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

const styles = `
  /* ===== Change Password (Figma) ===== */
  .ps-main .page.pw-page { max-width: none; margin: 0; padding: 28px 32px 48px; }
  .pw-page h1 { font-size: 28px; line-height: 1.2; font-weight: 700; color: #174c3c; margin: 0 0 2px; }
  .pw-sub { margin: 0 0 18px; font-size: 13px; color: #6b7a73; }

  .pw-grid {
    display: grid; grid-template-columns: minmax(0, 550px) 265px;
    gap: 16px; align-items: start;
  }
  .pw-card {
    background: #fff; border: 1px solid #dfe8e3; border-radius: 22px;
    padding: 24px 28px 28px; box-shadow: 0 1px 3px rgba(23, 76, 60, 0.04);
  }

  .pw-field { margin-bottom: 14px; }
  .pw-field label { display: block; margin-bottom: 8px; font-size: 12px; font-weight: 700; color: #26332e; }
  .pw-req { color: #d93a2b; margin-left: 10px; }
  .pw-input {
    width: 100%; padding: 12px 14px; border: 1px solid #d5dfda; border-radius: 10px;
    background: #fff; color: #26332e; font: inherit; font-size: 12px; outline: none;
  }
  .pw-input::placeholder { color: #8a9a92; }
  .pw-input:focus { border-color: #256b55; box-shadow: 0 0 0 3px rgba(37, 107, 85, 0.12); }
  .pw-input.error { border-color: #d93a2b; background: #fdf3f1; }
  .pw-error { margin-top: 6px; font-size: 12px; color: #d93a2b; }

  .pw-btns { display: flex; gap: 14px; margin-top: 22px; }
  .pw-btn {
    padding: 11px 26px; border-radius: 10px; border: 1.5px solid #256b55;
    font: inherit; font-size: 12px; font-weight: 700; cursor: pointer;
  }
  .pw-btn.solid { background: #256b55; color: #fff; }
  .pw-btn.solid:hover { background: #1d5a45; border-color: #1d5a45; }
  .pw-btn.outline { background: #fff; color: #174c3c; }
  .pw-btn.outline:hover { background: #eef5f1; }

  /* Password requirements card */
  .pw-reqcard {
    background: #fff; border: 1px solid #dfe8e3; border-radius: 14px;
    padding: 14px 16px 16px; box-shadow: 0 1px 3px rgba(23, 76, 60, 0.04);
  }
  .pw-reqcard strong { display: block; margin-bottom: 10px; font-size: 13px; color: #26332e; }
  .pw-reqlist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
  .pw-reqlist li { display: flex; align-items: center; gap: 10px; font-size: 11px; color: #6b7a73; }
  .pw-box {
    width: 16px; height: 16px; flex-shrink: 0; border: 1.5px solid #b5c0ba; border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; line-height: 1; color: #fff; background: #fff;
  }
  .pw-reqlist li.ok { color: #174c3c; }
  .pw-reqlist li.ok .pw-box { background: #256b55; border-color: #256b55; }

  @media (max-width: 900px) {
    .ps-main .page.pw-page { padding: 22px 16px 90px; }
    .pw-grid { grid-template-columns: 1fr; }
    .pw-card { padding: 20px; }
    .pw-btns { flex-direction: column; }
    .pw-btn { width: 100%; }
  }
`;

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
    <div className="page pw-page">
      <style>{styles}</style>

      <h1>{t('pw.title')}</h1>
      <p className="pw-sub">{t('pw.sub')}</p>

      {saved && <div className="profile-toast" role="status">{t('pw.saved')}</div>}

      <div className="pw-grid">
        <form className="pw-card" onSubmit={handleSubmit} noValidate>
          {FIELDS.map((f) => (
            <div className="pw-field" key={f.key}>
              <label htmlFor={`pw-${f.key}`}>
                {t(f.labelKey)}<span className="pw-req">*</span>
              </label>
              <input
                id={`pw-${f.key}`}
                className={`pw-input ${errors[f.key] ? 'error' : ''}`}
                type="password"
                autoComplete={f.autoComplete}
                placeholder={t(f.phKey)}
                value={form[f.key]}
                onChange={update(f.key)}
              />
              {errors[f.key] && <div className="pw-error">{t(errors[f.key])}</div>}
            </div>
          ))}

          <div className="pw-btns">
            <button type="submit" className="pw-btn solid">{t('pw.save')}</button>
            <button type="button" className="pw-btn outline" onClick={() => navigate('/patient/dashboard')}>
              {t('common.cancel')}
            </button>
          </div>
        </form>

        <aside className="pw-reqcard">
          <strong>{t('pw.reqTitle')}</strong>
          <ul className="pw-reqlist">
            {checks.map((c) => (
              <li key={c.labelKey} className={c.ok ? 'ok' : ''}>
                <span className="pw-box" aria-hidden="true">{c.ok ? '✓' : ''}</span>
                {t(c.labelKey)}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}