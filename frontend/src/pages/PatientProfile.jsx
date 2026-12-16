import { useState } from 'react';
import Icon from '../components/Icon';
import { useLanguage } from '../i18n/LanguageContext';
import { getPatients, updatePatient } from '../data/patientsStore';
import { COURSES, DEPARTMENTS } from '../data/schoolLists';

const GRADES = ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
const VALID_TYPES = ['student', 'employee', 'outsider'];

/* Fields the patient can edit. "shown" fields appear on the page like the Figma;
   the others (Birthdate, Sex) only appear in the Update Health Information form. */
const PERSONAL = [
  { key: 'email', label: 'Email Address', labelKey: 'prof.f.email', viewOnly: true, shown: true },
  { key: 'phone', label: 'Contact Number', labelKey: 'prof.f.phone', type: 'tel', shown: true },
  { key: 'course', label: 'Course', labelKey: 'prof.f.course', options: COURSES, shown: true },
  {
    key: 'yearLevel', label: 'Year Level', labelKey: 'prof.f.yearLevel', shown: true,
    options: ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'],
  },
  { key: 'birthdate', label: 'Birthdate', labelKey: 'prof.f.birthdate', type: 'date' },
  { key: 'sex', label: 'Sex', labelKey: 'prof.f.sex', options: ['Female', 'Male'] },
];

const EMERGENCY = [
  { key: 'emergencyName', label: 'Name', labelKey: 'prof.f.emName' },
  { key: 'emergencyRelation', label: 'Relationship', labelKey: 'prof.f.emRelation' },
  { key: 'emergencyPhone', label: 'Number', labelKey: 'prof.f.emNumber', type: 'tel' },
];

const findRecord = (email) =>
  getPatients().find((x) => x.email && x.email.toLowerCase() === String(email).toLowerCase());

// Kept per email, because logging out removes "user"
const storeKey = (email) => `healthProfile:${String(email || '').toLowerCase()}`;

function loadProfile() {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const saved = JSON.parse(localStorage.getItem(storeKey(user.email))) || {};
    return { ...user, ...saved };
  } catch {
    return {};
  }
}

// Copy what the admin's Patient Records page can show
function syncToAdmin(p) {
  const match = findRecord(p.email);
  if (!match) return;
  const data = {};
  if (p.phone) data.contact = p.phone;
  if (p.emergencyName) data.emergency = `${p.emergencyName} - ${p.emergencyPhone || ''}`;
  if (p.course) data.courseYear = [p.course, p.yearLevel].filter(Boolean).join(' - ');
  updatePatient(match.id, data);
}

/* ---------- small icons ---------- */
const ICONS = {
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  alert: (<><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4" /><path d="M12 17h.01" /></>),
  cross: (<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M12 8v8" /><path d="M8 12h8" /></>),
  pill: (<><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></>),
  clipboard: (<><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9z" /><path d="M9 12h6" /><path d="M9 16h6" /></>),
  phone: (<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />),
  upload: (<><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M4 20h16" /></>),
  info: (<><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></>),
};

function PIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const styles = `
  /* ===== My Health Profile (Figma) ===== */
  .ps-main .page.prof-page { max-width: none; margin: 0; padding: 28px 32px 48px; }
  .prof-page h1 { color: #174c3c; font-size: 28px; line-height: 1.2; margin: 0 0 4px; }
  .prof-muted { color: #6b7a73; font-size: 13px; margin: 0; }

  .prof-card {
    background: #fff; border: 1px solid #dfe8e3; border-radius: 14px;
    padding: 18px 22px; box-shadow: 0 1px 3px rgba(23, 76, 60, 0.04);
  }

  /* Header card */
  .prof-top { display: flex; align-items: center; margin: 20px 0 16px; padding: 22px 30px; }
  .prof-avatar {
    width: 68px; height: 68px; border-radius: 50%; background: #d6e6e0; color: #256b55;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .prof-divider { width: 1px; align-self: stretch; background: #dfe8e3; margin: 0 22px; }
  .prof-name { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 4px; }
  .prof-name h2 { margin: 0; font-size: 22px; font-weight: 700; color: #26332e; }
  .prof-active {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px;
    background: #d6e6e0; color: #174c3c; font-size: 11px; font-weight: 700;
  }
  .prof-active::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #256b55; }
  .prof-top .prof-muted { line-height: 1.55; }

  /* Two columns */
  .prof-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .prof-col { display: flex; flex-direction: column; gap: 14px; min-width: 0; }

  .prof-title {
    display: flex; align-items: center; gap: 10px; margin: 0 0 14px;
    font-size: 16px; font-weight: 700; color: #26332e;
  }
  .prof-title svg { color: #256b55; flex-shrink: 0; }
  .prof-small .prof-title { margin-bottom: 10px; }

  .prof-value { margin: 0; font-size: 12px; color: #26332e; white-space: pre-line; overflow-wrap: anywhere; }
  .prof-value.bold { font-weight: 700; }

  /* Personal Information (2 x 2) */
  .prof-values { display: grid; grid-template-columns: 1fr 1fr; row-gap: 14px; }
  .prof-values > div { min-width: 0; overflow-wrap: anywhere; }
  .prof-values > div:nth-child(even) { border-left: 1px solid #dfe8e3; padding-left: 16px; }
  .prof-values > div:nth-child(odd) { padding-right: 16px; }
  .prof-values b { display: block; font-size: 11px; font-weight: 700; color: #26332e; margin-bottom: 2px; }
  .prof-values span { font-size: 12px; color: #26332e; }

  /* Emergency Contact */
  .prof-em { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 16px; }
  .prof-em small { display: block; font-size: 11px; color: #6b7a73; margin-bottom: 2px; }
  .prof-em strong { font-size: 12px; font-weight: 700; color: #26332e; overflow-wrap: anywhere; }

  /* Update button + note */
  .prof-update {
    display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;
    padding: 14px 16px; border-radius: 12px; border: 1.5px solid #256b55;
    background: #256b55; color: #fff; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
  }
  .prof-update:hover { background: #1d5a45; border-color: #1d5a45; }
  .prof-note {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    margin: 2px 0 0; font-size: 11px; color: #6b7a73; text-align: center;
  }
  .prof-note svg { flex-shrink: 0; }

  /* Edit form */
  .prof-form { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
  .prof-field label { display: block; margin-bottom: 4px; font-size: 11px; font-weight: 700; color: #26332e; }
  .prof-field .input {
    width: 100%; padding: 9px 11px; border: 1px solid #d5dfda; border-radius: 9px;
    background: #fff; color: #26332e; font: inherit; font-size: 12px; outline: none;
  }
  .prof-field .input:focus { border-color: #256b55; box-shadow: 0 0 0 3px rgba(37, 107, 85, 0.12); }
  .prof-field .readonly { padding: 9px 0; font-size: 12px; color: #26332e; overflow-wrap: anywhere; }
  .prof-edit-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .prof-btn {
    padding: 13px 16px; border-radius: 12px; border: 1.5px solid #256b55; background: #fff;
    color: #174c3c; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
  }
  .prof-btn:hover { background: #eef5f1; }
  .prof-btn.solid { background: #256b55; color: #fff; }
  .prof-btn.solid:hover { background: #1d5a45; }

  @media (max-width: 900px) {
    .ps-main .page.prof-page { padding: 22px 16px 90px; }
    .prof-cols { grid-template-columns: 1fr; }
    .prof-top { padding: 18px; }
    .prof-divider { margin: 0 14px; }
    .prof-form { grid-template-columns: 1fr; }
  }
`;

export default function PatientProfile() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState(loadProfile);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState('');

  // Uses the translation if it exists, otherwise the English text given here
  const tr = (key, fallback) => {
    const value = t(key);
    return value !== key ? value : fallback;
  };

  const name = profile.name || [profile.firstName, profile.lastName].filter(Boolean).join(' ') || tr('nav.patient', 'Patient');
  const idNumber = profile.idNumber || profile.idNo || profile.studentId || profile.employeeId || '—';
  const course = profile.course || profile.program || '';
  const values = {
    ...profile,
    phone: profile.phone || profile.contactNumber || '',
    yearLevel: profile.yearLevel || profile.year || '',
    course: profile.course || profile.program || '',
  };

    // The infirmary's record first, then the medical details saved on the account itself
  const record = { ...(findRecord(profile.email) || {}) };
  ['bloodType', 'allergies', 'existingConditions', 'medications', 'healthHistory'].forEach((k) => {
    if (!record[k] && profile[k]) record[k] = profile[k];
  });

  // Student / Employee / Outsider comes from the login choice.
  // If your app saves it under a different key, add that key to this list.
  const rawType = String(
    profile.userType || profile.patientType || profile.category ||
    profile.type || profile.accountType || profile.role || ''
  ).toLowerCase();
  const role = VALID_TYPES.includes(rawType) ? rawType : 'student';
  const roleLabel = tr(`prof.role.${role}`, role.charAt(0).toUpperCase() + role.slice(1));

  // Students get Course and Year Level, employees get Department, outsiders get neither
  const fieldsOf = (list) => list.flatMap((f) => {
    if (f.key === 'course') {
      if (role === 'employee') {
        return [{ key: 'department', label: 'Department / Office', labelKey: 'prof.f.department', options: DEPARTMENTS, shown: true }];
      }
      return role === 'student' && profile.level !== 'ids' ? [f] : [];
    }
    if (f.key === 'yearLevel') {
      if (role !== 'student') return [];
      return [profile.level === 'ids'
        ? { ...f, label: 'Grade Level', labelKey: 'prof.f.gradeLevel', options: GRADES }
        : f];
    }
    return [f];
  });

  const personalFields = fieldsOf(PERSONAL);
  const shownFields = personalFields.filter((f) => f.shown);
  const editFields = [...personalFields, ...EMERGENCY].filter((f) => !f.viewOnly);

  const yearLine = role === 'student' ? values.yearLevel : '';
  const typeLine = [roleLabel, role === 'employee' ? profile.department : course].filter(Boolean).join(' • ');
  const idText = t('prof.patientId', { id: idNumber });
  const idLine = idText !== 'prof.patientId' ? idText : `Patient ID: ${idNumber}`;

  const none = tr('prof.notProvided', 'Not provided');
  const notYet = tr('prof.notYet', 'Not yet recorded');

  function startEdit() {
    setForm(Object.fromEntries(editFields.map((f) => [f.key, values[f.key] || ''])));
    setEditing(true);
    setMessage('');
  }

  function cancelEdit() {
    setEditing(false);
    setMessage('');
  }

  function save(e) {
    e.preventDefault();
    const badPhone = editFields.some((f) => f.type === 'tel' && form[f.key] && !/^\+?[\d\s-]{7,15}$/.test(form[f.key]));
    if (badPhone) {
      setMessage(tr('prof.errPhone', 'Enter a valid contact number, e.g. 0912 345 6789.'));
      return;
    }
    const next = { ...values, ...form };
    localStorage.setItem(storeKey(next.email), JSON.stringify(next));
    localStorage.setItem('user', JSON.stringify(next));
    syncToAdmin(next);
    setProfile(next);
    setEditing(false);
    setMessage(tr('prof.saved', 'Saved.'));
  }

  function input(f) {
    const props = {
      id: `prof-${f.key}`,
      className: 'input',
      value: form[f.key] ?? '',
      onChange: (e) => setForm({ ...form, [f.key]: e.target.value }),
    };
    if (f.options) {
      return (
        <select {...props}>
          <option value="">{tr('prof.select', 'Select')}</option>
          {/* keep an older saved value selectable */}
          {form[f.key] && !f.options.includes(form[f.key]) && <option>{form[f.key]}</option>}
          {f.options.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    }
    return <input {...props} type={f.type || 'text'} max={f.type === 'date' ? new Date().toISOString().slice(0, 10) : undefined} />;
  }

  const label = (f) => tr(f.labelKey, f.label);

  // The edit form shows these two groups inside their own cards
  const personalEdit = personalFields.filter((f) => !f.viewOnly || f.key === 'email');

  return (
    <div className="page page-wide prof-page">
      <style>{styles}</style>
      <h1>{tr('prof.title', 'My Health Profile')}</h1>
      <p className="prof-muted">{tr('prof.sub', 'Manage your personal details and health information.')}</p>

      {/* Header card */}
      <div className="prof-card prof-top">
        <div className="prof-avatar"><Icon name="user" size={32} /></div>
        <div className="prof-divider" />
        <div>
          <div className="prof-name">
            <h2>{name}</h2>
            <span className="prof-active">{tr('prof.active', 'Active')}</span>
          </div>
          <p className="prof-muted">{idLine}</p>
          {typeLine && <p className="prof-muted">{typeLine}</p>}
          {yearLine && <p className="prof-muted">{yearLine}</p>}
        </div>
      </div>

      {message && <div className="profile-toast" role="status">{message}</div>}

      <form onSubmit={save}>
        <div className="prof-cols">
          {/* ===== Left column ===== */}
          <div className="prof-col">
            {/* Personal Information */}
            <section className="prof-card">
              <h3 className="prof-title"><PIcon name="user" />{tr('prof.personal', 'Personal Information')}</h3>
              {editing ? (
                <div className="prof-form">
                  {personalEdit.map((f) => (
                    <div key={f.key} className="prof-field">
                      <label htmlFor={`prof-${f.key}`}>{label(f)}</label>
                      {f.viewOnly ? <div className="readonly">{values[f.key] || none}</div> : input(f)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="prof-values">
                  {shownFields.map((f) => (
                    <div key={f.key}>
                      <b>{label(f)}</b>
                      <span>{values[f.key] || none}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Relevant Health History */}
            <section className="prof-card prof-small">
              <h3 className="prof-title"><PIcon name="clipboard" />{tr('prof.history', 'Relevant Health History')}</h3>
              <p className="prof-value">
                {record.healthHistory || tr('prof.noHistory', 'No additional health history provided.')}
              </p>
            </section>

            {/* Emergency Contact */}
            <section className="prof-card">
              <h3 className="prof-title"><PIcon name="phone" />{tr('prof.emergency', 'Emergency Contact')}</h3>
              {editing ? (
                <div className="prof-form">
                  {EMERGENCY.map((f) => (
                    <div key={f.key} className="prof-field">
                      <label htmlFor={`prof-${f.key}`}>{label(f)}</label>
                      {input(f)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="prof-em">
                  {EMERGENCY.map((f) => (
                    <div key={f.key}>
                      <small>{label(f)}</small>
                      <strong>{values[f.key] || none}</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* ===== Right column ===== */}
          <div className="prof-col">
            <section className="prof-card prof-small">
              <h3 className="prof-title"><PIcon name="alert" />{tr('prof.allergies', 'Allergies')}</h3>
              <p className="prof-value bold">{record.allergies || notYet}</p>
            </section>

            <section className="prof-card prof-small">
              <h3 className="prof-title"><PIcon name="cross" />{tr('prof.conditions', 'Existing Medical Conditions')}</h3>
              <p className="prof-value bold">{record.existingConditions || notYet}</p>
            </section>

            <section className="prof-card prof-small">
              <h3 className="prof-title"><PIcon name="pill" />{tr('prof.medications', 'Current Medications')}</h3>
              <p className="prof-value bold">{record.medications || notYet}</p>
            </section>

            {editing ? (
              <div className="prof-edit-actions">
                <button type="button" className="prof-btn" onClick={cancelEdit}>
                  {t('common.cancel') !== 'common.cancel' ? t('common.cancel') : 'Cancel'}
                </button>
                <button type="submit" className="prof-btn solid">{tr('prof.saveChanges', 'Save Changes')}</button>
              </div>
            ) : (
              <button type="button" className="prof-update" onClick={startEdit}>
                <PIcon name="upload" />
                {tr('prof.update', 'Update Health Information')}
              </button>
            )}

            <p className="prof-note">
              <PIcon name="info" size={13} />
              {tr('prof.reviewNote', 'Your updates will be reviewed by the MSU at Naawan Infirmary.')}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}