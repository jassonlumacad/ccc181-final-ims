import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { accountByEmail, nameOf, typeOf, idOf, courseOf, yearOf, savedProfile } from '../data/dentalData';
import { getPatients, updatePatient } from '../data/patientsStore';
import { COURSES, DEPARTMENTS } from '../data/schoolLists';
import { useLanguage } from '../i18n/LanguageContext';
import { trOr } from '../i18n/helpers';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'];
const GRADES = ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
const phoneOk = (v) => /^\+?[\d\s-]{7,15}$/.test(String(v).trim());

// Copy what the infirmary's Patient Records page can show (same as the patient's own profile page)
function syncToAdmin(p) {
  const match = getPatients().find((x) => x.email && x.email.toLowerCase() === String(p.email).toLowerCase());
  if (!match) return;
  const data = {};
  if (p.phone) data.contact = p.phone;
  if (p.emergencyName) data.emergency = `${p.emergencyName} - ${p.emergencyPhone || ''}`;
  if (p.course) data.courseYear = [p.course, p.yearLevel].filter(Boolean).join(' - ');
  updatePatient(match.id, data);
}

function Locked({ id, label, value, hint }) {
  return (
    <div className="ck-field">
      <label htmlFor={id}>{label}</label>
      <div className="ck-lockwrap">
        <input id={id} className="ck-input locked" value={value} readOnly title={hint} />
        <span className="ck-lock-ic"><Icon name="lock" size={14} /></span>
      </div>
    </div>
  );
}

export default function ClerkUpdatePatient() {
  const { t } = useLanguage();
  const { email, id } = useParams();
  const navigate = useNavigate();

  const acc = accountByEmail(email);
  const saved = savedProfile(email);
  const p = { ...(acc || {}), ...saved };

  const [form, setForm] = useState(() => ({
    phone: p.phone || p.contactNumber || '',
    emergencyName: p.emergencyName || '',
    emergencyPhone: p.emergencyPhone || '',
    course: p.course || p.program || '',
    yearLevel: p.yearLevel || p.year || '',
    department: p.department || '',
  }));
  const [errors, setErrors] = useState({}); // values are translation keys

  const detailsPath = `/clerk/appointments/${encodeURIComponent(email)}/${id}`;

  if (!acc) {
    return (
      <div className="dn-page">
        <Link to="/clerk/appointments" className="dn-back">‹ {t('dn.back')}</Link>
        <div className="dn-card"><p className="dn-empty">{t('dn.patientNotFound')}</p></div>
      </div>
    );
  }

  // Students get Course + Year (or Grade Level), employees get Department, outsiders get neither
  const type = typeOf(p);
  let academic = [];
  if (type === 'student') {
    academic = p.level === 'ids'
      ? [{ key: 'yearLevel', label: 'reg.f.gradeLevel', options: GRADES }]
      : [
          { key: 'course', label: 'reg.f.course', options: COURSES },
          { key: 'yearLevel', label: 'reg.f.yearLevel', options: YEARS },
        ];
  } else if (type === 'employee') {
    academic = [{ key: 'department', label: 'reg.f.department', options: DEPARTMENTS }];
  }

  const year = yearOf(p);
  const course = [courseOf(p), year && trOr(t, `opt.${year}`, year)].filter(Boolean).join(' – ');

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: '' }));
  };

  function save(ev) {
    ev.preventDefault();

    const e = {};
    if (!form.phone.trim()) e.phone = 'login.errRequired';
    else if (!phoneOk(form.phone)) e.phone = 'prof.errPhone';
    if (form.emergencyPhone.trim() && !phoneOk(form.emergencyPhone)) e.emergencyPhone = 'prof.errPhone';
    academic.forEach((f) => {
      if (!String(form[f.key]).trim()) e[f.key] = 'login.errRequired';
    });
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    // Saved in the same place as the patient's own Health Profile, so the patient sees the change
    const changes = {
      phone: form.phone.trim(),
      emergencyName: form.emergencyName.trim(),
      emergencyPhone: form.emergencyPhone.trim(),
    };
    academic.forEach((f) => {
      changes[f.key] = form[f.key];
    });

    const next = { ...saved, ...changes };
    localStorage.setItem(`healthProfile:${String(email).toLowerCase()}`, JSON.stringify(next));
    syncToAdmin({ ...acc, ...next });

    navigate(detailsPath, { state: { toast: 'ck.infoSaved' } });
  }

  const select = (f) => (
    <div className="ck-field" key={f.key}>
      <label htmlFor={`up-${f.key}`}>{t(f.label)} <span className="ck-req">*</span></label>
      <select id={`up-${f.key}`} className={`ck-input ${errors[f.key] ? 'error' : ''}`} value={form[f.key]} onChange={set(f.key)}>
        <option value="">{t('prof.select')}</option>
        {/* keep an older saved value selectable */}
        {form[f.key] && !f.options.includes(form[f.key]) && <option value={form[f.key]}>{form[f.key]}</option>}
        {f.options.map((o) => <option key={o} value={o}>{trOr(t, `opt.${o}`, o)}</option>)}
      </select>
      {errors[f.key] && <div className="ck-err">{t(errors[f.key])}</div>}
    </div>
  );

  return (
    <form className="dn-page" onSubmit={save} noValidate>
      <Link to="/clerk/appointments" className="dn-back">‹ {t('dn.back')}</Link>
      <h1 className="dn-title">{t('ck.upTitle')}</h1>
      <p className="dn-sub">{t('ck.upSub')}</p>

      <div className="ck-update">
        <div className="ck-stack">
          <section className="dn-card dn-person">
            <span className="dn-avatar big"><Icon name="user" size={28} /></span>
            <div>
              <strong className="dn-person-name">{nameOf(p)}</strong>
              <span>{[idOf(p), t(`role.${type}`)].filter(Boolean).join(' · ')}</span>
              {course && <span>{course}</span>}
            </div>
          </section>

          <section className="dn-card">
            <div className="dn-card-head"><h2><Icon name="user" size={16} /> {t('ck.personal')}</h2></div>
            <div className="ck-form">
              <Locked id="up-name" label={t('dn.fullName')} value={nameOf(p)} hint={t('ck.lockedHint')} />
              <Locked id="up-id" label={t('ck.idLabel')} value={idOf(p) || '—'} hint={t('ck.lockedHint')} />
            </div>
          </section>

          <section className="dn-card">
            <div className="dn-card-head"><h2><Icon name="user" size={16} /> {t('ck.emergency')}</h2></div>
            <div className="ck-form">
              <div className="ck-field">
                <label htmlFor="up-emName">{t('ck.contactName')}</label>
                <input id="up-emName" className="ck-input" value={form.emergencyName} onChange={set('emergencyName')} />
              </div>
              <div className="ck-field">
                <label htmlFor="up-emPhone">{t('ck.contactNumber')}</label>
                <input
                  id="up-emPhone"
                  type="tel"
                  className={`ck-input ${errors.emergencyPhone ? 'error' : ''}`}
                  value={form.emergencyPhone}
                  onChange={set('emergencyPhone')}
                />
                {errors.emergencyPhone && <div className="ck-err">{t(errors.emergencyPhone)}</div>}
              </div>
            </div>
          </section>
        </div>

        <div className="ck-stack">
          <section className="dn-card">
            <div className="dn-card-head"><h2><Icon name="user" size={16} /> {t('ck.contactInfo')}</h2></div>
            <div className="ck-form">
              <Locked id="up-email" label={t('prof.f.email')} value={p.email} hint={t('ck.emailLocked')} />
              <p className="ck-note">{t('ck.emailLocked')}</p>

              <div className="ck-field">
                <label htmlFor="up-phone">{t('prof.f.phone')} <span className="ck-req">*</span></label>
                <input
                  id="up-phone"
                  type="tel"
                  className={`ck-input ${errors.phone ? 'error' : ''}`}
                  value={form.phone}
                  onChange={set('phone')}
                />
                {errors.phone && <div className="ck-err">{t(errors.phone)}</div>}
              </div>

              {academic.map(select)}
            </div>
          </section>

          <button type="submit" className="ck-save">{t('ck.save')}</button>
          <button type="button" className="ck-cancel-btn" onClick={() => navigate(detailsPath)}>{t('common.cancel')}</button>
        </div>
      </div>
    </form>
  );
}