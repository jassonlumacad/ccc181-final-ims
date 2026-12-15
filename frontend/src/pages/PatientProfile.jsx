import { useState } from 'react';
import Icon from '../components/Icon';
import { getPatients, updatePatient } from '../data/patientsStore';
import { COURSES, DEPARTMENTS } from '../data/schoolLists';

const GRADES = ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
const VALID_TYPES = ['student', 'employee', 'outsider'];

// Cards with "fields" can be edited by the patient (fields marked viewOnly are shown but not editable)
const CARDS = [
  { id: 'personal', title: 'Personal Information', fields: [
    { key: 'email', label: 'Email Address', viewOnly: true },
    { key: 'phone', label: 'Contact Number', type: 'tel' },
    { key: 'course', label: 'Course', options: COURSES },
    { key: 'yearLevel', label: 'Year Level', options: ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'] },
    { key: 'birthdate', label: 'Birthdate', type: 'date' },
    { key: 'sex', label: 'Sex', options: ['Female', 'Male'] },
    { key: 'bloodType', label: 'Blood Type', viewOnly: true }, // only the admin can change this
  ] },
  { id: 'emergency', title: 'Emergency Contact', fields: [
    { key: 'emergencyName', label: 'Name' },
    { key: 'emergencyRelation', label: 'Relationship' },
    { key: 'emergencyPhone', label: 'Number', type: 'tel' },
  ] },
  // View only: filled from the admin's patient record
  { id: 'allergies', title: 'Allergies', admin: 'allergies' },
  { id: 'conditions', title: 'Existing Medical Conditions', admin: 'existingConditions' },
  { id: 'medications', title: 'Current Medications', admin: 'medications' },
  { id: 'history', title: 'Relevant Health History', admin: 'healthHistory' },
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

const styles = `
  .prof-page h1 { color: #17483a; margin: 0 0 4px; }
  .prof-muted { color: #6b7c74; font-size: 13px; margin: 0; }
  .prof-card { background: #fff; border: 1px solid #d5dfda; border-radius: 14px; padding: 20px; }
  .prof-top { display: flex; gap: 20px; align-items: center; margin: 20px 0 16px; }
  .prof-avatar { width: 72px; height: 72px; border-radius: 50%; background: #e0eee8; color: #246b54; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .prof-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .prof-head { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
  .prof-head h3 { margin: 0; font-size: 16px; }
  .prof-link { background: none; border: 0; color: #1f6b4f; font-weight: 700; cursor: pointer; }
  .prof-values { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 14px; overflow-wrap: anywhere; }
  .prof-values span, .prof-field label { display: block; font-size: 12px; color: #6b7c74; }
  .prof-field { margin-bottom: 10px; }
  .prof-field .prof-check { display: flex; gap: 6px; align-items: center; margin-top: 6px; }
  .prof-actions { display: flex; justify-content: flex-end; gap: 8px; }
  .prof-btn { padding: 8px 18px; border-radius: 9px; border: 1px solid #246b54; background: #fff; color: #246b54; font-weight: 600; cursor: pointer; }
  .prof-btn.solid { background: #246b54; color: #fff; }
  @media (max-width: 900px) { .prof-grid { grid-template-columns: 1fr; } }
`;

export default function PatientProfile() {
  const [profile, setProfile] = useState(loadProfile);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState('');

  const name = profile.name || [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Patient';
  const idNumber = profile.idNumber || profile.studentId || profile.employeeId || '—';
  const course = profile.course || profile.program || '';
  const values = {
    ...profile,
    phone: profile.phone || profile.contactNumber || '',
    yearLevel: profile.yearLevel || profile.year || '',
    course: profile.course || profile.program || '',
  };

  const record = findRecord(profile.email) || {};

  // Blood Type is set by the admin, so the admin's record wins over anything saved locally
  const valueOf = (key) => (key === 'bloodType' ? (record.bloodType || values.bloodType) : values[key]);

  // Student / Employee / Outsider comes from the login choice.
  // If your app saves it under a different key, add that key to this list.
  const rawType = String(
    profile.userType || profile.patientType || profile.category ||
    profile.type || profile.accountType || profile.role || ''
  ).toLowerCase();
  const role = VALID_TYPES.includes(rawType) ? rawType : 'student';

  // Students get Course and Year Level, employees get Department, outsiders get neither
  const fieldsOf = (card) => card.fields.flatMap((f) => {
    if (f.key === 'course') {
      if (role === 'employee') return [{ key: 'department', label: 'Department / Office', options: DEPARTMENTS }];
      return role === 'student' && profile.level !== 'ids' ? [f] : [];
    }
    if (f.key === 'yearLevel') {
      if (role !== 'student') return [];
      return [profile.level === 'ids' ? { ...f, label: 'Grade Level', options: GRADES } : f];
    }
    return [f];
  });

  // Fields shown in the edit form (view-only ones like Email are left out)
  const editFieldsOf = (card) => fieldsOf(card).filter((f) => !f.viewOnly);

  function startEdit(card) {
    setForm(Object.fromEntries(editFieldsOf(card).map((f) => [f.key, values[f.key] || ''])));
    setEditing(card.id);
    setMessage('');
  }

  function save(e, card) {
    e.preventDefault();
    const badPhone = card.fields.some((f) => f.type === 'tel' && form[f.key] && !/^\+?[\d\s-]{7,15}$/.test(form[f.key]));
    if (badPhone) {
      setMessage('Enter a valid contact number, e.g. 0912 345 6789.');
      return;
    }
    const next = { ...values, ...form };
    localStorage.setItem(storeKey(next.email), JSON.stringify(next));
    localStorage.setItem('user', JSON.stringify(next));
    syncToAdmin(next);
    setProfile(next);
    setEditing(null);
    setMessage('Saved.');
  }

  function input(f) {
    const props = {
      id: `prof-${f.key}`,
      className: 'input',
      value: form[f.key],
      onChange: (e) => setForm({ ...form, [f.key]: e.target.value }),
    };
    if (f.options) {
      return (
        <select {...props}>
          <option value="">Select</option>
          {/* keep an older saved value selectable */}
          {form[f.key] && !f.options.includes(form[f.key]) && <option>{form[f.key]}</option>}
          {f.options.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    }
    return <input {...props} type={f.type || 'text'} max={f.type === 'date' ? new Date().toISOString().slice(0, 10) : undefined} />;
  }

  return (
    <div className="page page-wide prof-page">
      <style>{styles}</style>
      <h1>My Health Profile</h1>
      <p className="prof-muted">Manage your personal details and health information.</p>

      <div className="prof-card prof-top">
        <div className="prof-avatar"><Icon name="user" size={32} /></div>
        <div>
          <h2 style={{ margin: 0 }}>{name}</h2>
          <p className="prof-muted">Patient ID: {idNumber}</p>
          <p className="prof-muted">{[role.charAt(0).toUpperCase() + role.slice(1), role === 'employee' ? profile.department : course].filter(Boolean).join(' • ')}</p>
          <p className="prof-muted">{profile.email}</p>
        </div>
      </div>

      {message && <div className="profile-toast" role="status">{message}</div>}

      <div className="prof-grid">
        {CARDS.map((card) => (
          <section key={card.id} className="prof-card">
            <div className="prof-head">
              <h3>{card.title}</h3>
              {card.fields && editing !== card.id && (
                <button className="prof-link" onClick={() => startEdit(card)}>Edit ✎</button>
              )}
            </div>

            {card.admin ? (
              <strong style={{ whiteSpace: 'pre-line' }}>{record[card.admin] || 'Not yet recorded by the infirmary'}</strong>
            ) : editing === card.id ? (
              <form onSubmit={(e) => save(e, card)}>
                {editFieldsOf(card).map((f) => (
                  <div key={f.key} className="prof-field">
                    <label htmlFor={`prof-${f.key}`}>{f.label}</label>
                    {input(f)}
                  </div>
                ))}
                <div className="prof-actions">
                  <button type="button" className="prof-btn" onClick={() => { setEditing(null); setMessage(''); }}>Cancel</button>
                  <button type="submit" className="prof-btn solid">Save</button>
                </div>
              </form>
            ) : (
              <>
                <div className="prof-values">
                  {fieldsOf(card).map((f) => (
                    <div key={f.key}>
                      <span>{f.label}</span>
                      <strong>{valueOf(f.key) || 'Not provided'}</strong>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        ))}
      </div>

      <p className="prof-muted" style={{ marginTop: 16 }}>
        Your health information is for MSU at Naawan Infirmary use. Medical details are updated by the infirmary.
      </p>
    </div>
  );
}