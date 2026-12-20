import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { users } from '../data/mockData';
import EyeIcon from '../components/EyeIcon';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import logo from '../assets/logo.jpg';
import '../register.css';

/* ---------- EDIT THESE LISTS to match your school ---------- */
import { COURSES, DEPARTMENTS } from '../data/schoolLists';

/* The third box in the "I am a" menu (Patient > Student > ...) */
const LEVELS = {
  college: 'MSUN College',
  ids: 'MSUN IDS',
};

/* These values are what gets SAVED, so they stay in English.
   Only the text shown on screen is translated (see "opt.*" in translations.js). */
const YEAR_LEVELS = {
  college: ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'],
  ids: ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
};

const ACCEPTED_DOCS_LEFT = ['reg.doc.enrollment', 'reg.doc.regForm', 'reg.doc.studentId'];
const ACCEPTED_DOCS_RIGHT = ['reg.doc.admission', 'reg.doc.proof'];

/* Sections of the Data Privacy Notice popup (see "reg.priv*" in translations.js) */
const PRIVACY_SECTIONS = [
  { icon: 'user', title: 'reg.priv1T', body: 'reg.priv1B' },
  { icon: 'shield', title: 'reg.priv2T', body: 'reg.priv2B' },
  { icon: 'scale', title: 'reg.priv3T', body: 'reg.priv3B' },
];

/* ---------- The "I am a" menu ---------- */
const GROUPS = {
  patient: {
    labelKey: 'reg.groupPatient',
    roles: ['student', 'employee', 'outsider'],
  },
  staff: {
    labelKey: 'reg.groupStaff',
    roles: ['doctor', 'dentist', 'nurse', 'clerk'],
  },
};
/* Saved as the staff member's position, so it stays in English */
const ROLE_LABEL = {
  student: 'Student', employee: 'Employee', outsider: 'Outsider',
  doctor: 'Doctor', dentist: 'Dentist', nurse: 'Nurse', clerk: 'Clerk',
};
const STAFF_ROLES = ['doctor', 'dentist', 'nurse', 'clerk'];
const groupOf = (role) => (STAFF_ROLES.includes(role) ? 'staff' : 'patient');

const MB = 1024 * 1024;

/* ---------- Small inline icons (no extra packages needed) ---------- */
function Svg({ size = 16, children }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const UserPlusIcon = (p) => <Svg {...p}><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0" /><path d="M19 8v6M16 11h6" /></Svg>;
const FileIcon = (p) => <Svg {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5" /></Svg>;
const InfoIcon = (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Svg>;
const ShieldIcon = (p) => <Svg {...p}><path d="M12 3l8 3v6c0 4.5-3.2 8.2-8 9-4.8-.8-8-4.5-8-9V6l8-3Z" /><path d="m9 12 2 2 4-4" /></Svg>;
const PersonIcon = (p) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Svg>;
const ScaleIcon = (p) => <Svg {...p}><path d="M12 3v18" /><path d="M8 21h8" /><path d="M5 7h14" /><path d="M7 7l-3 7a3 3 0 0 0 6 0L7 7Z" /><path d="M17 7l-3 7a3 3 0 0 0 6 0l-3-7Z" /></Svg>;
const PRIV_ICONS = { user: PersonIcon, shield: ShieldIcon, scale: ScaleIcon };

/* ---------- Fields that change with the role ----------
   label / ph / blank are translation KEYS (see "reg.f.*", "reg.ph.*", "reg.blank.*") */
const ROLE_EXTRAS = {
  employee: [
    { name: 'employeeId', label: 'reg.f.employeeId', ph: 'reg.ph.employeeId' },
    { name: 'department', label: 'reg.f.department', options: DEPARTMENTS, blank: 'reg.blank.department' },
    { name: 'position', label: 'reg.f.position', ph: 'reg.ph.position' },
  ],
  outsider: [],
};

/* Student-specific fields depend on the school level */
function studentExtras(level, newStudent) {
  if (level === 'ids') {
    return [
      { name: 'studentId', label: 'reg.f.lrn', ph: 'reg.ph.lrn', max: 12, inputMode: 'numeric' },
      { name: 'yearLevel', label: 'reg.f.gradeLevel', options: YEAR_LEVELS.ids, blank: 'reg.blank.gradeLevel' },
    ];
  }
  return [
    {
      name: 'studentId',
      label: 'reg.f.studentId',
      ph: newStudent ? 'reg.ph.studentIdNew' : 'reg.ph.studentId',
      optional: newStudent,
    },
    { name: 'course', label: 'reg.f.course', options: COURSES, blank: 'reg.blank.course' },
    { name: 'yearLevel', label: 'reg.f.yearLevel', options: YEAR_LEVELS.college, blank: 'reg.blank.yearLevel' },
  ];
}

function buildFields(role, ctx) {
  const { level, newStudent } = ctx;
  const staff = groupOf(role) === 'staff';
  const secondary = role === 'student' && level === 'ids';
  const msunEmail = staff || role === 'employee' || (role === 'student' && level === 'college' && !newStudent);

  const common = [
    { name: 'lastName', label: 'reg.f.lastName', ph: 'reg.ph.lastName', span: 1 },
    { name: 'firstName', label: 'reg.f.firstName', ph: 'reg.ph.firstName', span: 1 },
    { name: 'mi', label: 'reg.f.mi', ph: 'reg.ph.mi', span: 1, optional: true, max: 2 },
    { name: 'sex', label: 'reg.f.sex', options: ['Male', 'Female'], blank: 'reg.blank.sex', span: 1 },
    {
      name: 'email',
      label: msunEmail ? 'reg.f.emailMsun' : 'reg.f.email',
      ph: msunEmail ? 'reg.ph.emailMsun' : 'reg.ph.email',
      type: 'email',
      span: 2,
    },
    { name: 'phone', label: 'reg.f.phone', ph: 'reg.ph.phone', type: 'tel', span: 1 },
    { name: 'birthdate', label: 'reg.f.birthdate', type: 'date', span: 1 },
    { name: 'address', label: 'reg.f.address', ph: 'reg.ph.address', span: 2 },
  ];

  let extras = [];
  if (role === 'student') extras = studentExtras(level, newStudent);
  else if (staff) {
    extras = [
      { name: 'staffId', label: 'reg.f.staffId', ph: 'reg.ph.staffId' },
      { name: 'position', label: 'reg.f.positionStaff', fixed: ROLE_LABEL[role], fixedKey: `role.${role}` },
    ];
  } else extras = ROLE_EXTRAS[role] || [];
  extras = extras.map((f) => ({ ...f, span: 1 }));

  const guardian = secondary
    ? [
        { name: 'guardianName', label: 'reg.f.guardianName', ph: 'reg.ph.guardianName', span: 1 },
        { name: 'guardianPhone', label: 'reg.f.guardianPhone', ph: 'reg.ph.phone', type: 'tel', span: 1 },
      ]
    : [];

  const security = [
    { name: 'password', label: 'reg.f.password', ph: 'reg.ph.password', kind: 'password', span: 1 },
    { name: 'confirm', label: 'reg.f.confirm', ph: 'reg.ph.confirm', kind: 'password', span: 1 },
  ];

  return [...common, ...extras, ...guardian, ...security];
}

export default function Register() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [role, setRole] = useState('');
  const [level, setLevel] = useState(''); // college | ids (students only)
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState('patient');
  const [levelMenuOpen, setLevelMenuOpen] = useState(false); // third box (Student > MSUN College / MSUN IDS)
  const [newStudent, setNewStudent] = useState(false);
  const [proof, setProof] = useState(null); // { name, dataUrl }
  const [form, setForm] = useState({});
  const [showPw, setShowPw] = useState({});
  const [agree, setAgree] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false); // Data Privacy Notice pop-up
  // errors are stored as { key, vars } so they re-translate when the language changes
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(''); // a translation key
  const [done, setDone] = useState(null); // 'patient' | 'staff' | null
  const menuRef = useRef(null);

  const group = role ? groupOf(role) : '';
  const isStaff = group === 'staff';
  const isStudent = role === 'student';
  const secondary = isStudent && level === 'ids';
  const showNewStudentBox = isStudent && level === 'college';
  const collegeNew = isStudent && level === 'college' && newStudent;
  const needsProof = collegeNew || secondary;
  const maxProofBytes = secondary ? 5 * MB : 2 * MB;
  const maxProofMB = maxProofBytes / MB;

  // Students must pick MSUN College or MSUN IDS in the menu before the form appears
  const showForm = Boolean(role) && (!isStudent || Boolean(level));
  const fields = showForm ? buildFields(role, { level, newStudent }) : [];

  // Translate with a fallback, for values like course names that have no translation
  const tr = (key, fallback) => {
    const v = t(key);
    return v === key ? fallback : v;
  };

  // Turn a stored error into text in the current language
  const errText = (err) => {
    if (!err) return '';
    const vars = { ...(err.vars || {}) };
    if (vars.fieldKey) vars.field = t(vars.fieldKey);
    return t(err.key, vars);
  };

  // Close the dropdown when clicking outside it
  useEffect(() => {
    function onDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setLevelMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // Privacy pop-up: close with Esc, and stop the page behind it from scrolling
  useEffect(() => {
    if (!showPrivacy) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') setShowPrivacy(false);
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [showPrivacy]);

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // r = role, l = school level (only for students)
  function pickRole(r, l = '') {
    setRole(r);
    setLevel(l);
    setMenuOpen(false);
    setLevelMenuOpen(false);
    setNewStudent(false);
    setProof(null);
    setForm((f) => ({ ...f, course: '', yearLevel: '', department: '', studentId: '' }));
    setErrors({});
  }

  function handleProof(ev) {
    const file = ev.target.files?.[0];
    if (!file) return;
    if (file.size > maxProofBytes) {
      setErrors((e) => ({ ...e, proof: { key: 'reg.errFileSize', vars: { mb: maxProofMB } } }));
      ev.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProof({ name: file.name, dataUrl: reader.result });
      setErrors((e) => ({ ...e, proof: undefined }));
    };
    reader.readAsDataURL(file);
  }

  function validate(registered) {
    const e = {};
    if (!role) {
      e.role = { key: 'reg.errRole' };
      return e;
    }
    if (isStudent && !level) {
      e.role = { key: 'reg.errLevel' };
      return e;
    }

    fields.forEach((f) => {
      const v = String(form[f.name] || '').trim();
      if (!f.optional && !f.fixed && !v) e[f.name] = { key: 'reg.errRequired', vars: { fieldKey: f.label } };
    });

    const email = (form.email || '').trim();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = { key: 'login.errEmail' };

    ['phone', 'guardianPhone'].forEach((k) => {
      const p = (form[k] || '').replace(/\s/g, '');
      if (p && !/^09\d{9}$/.test(p)) e[k] = { key: 'reg.errPhone' };
    });

    // LRN is 12 digits and can only belong to one account
    if (secondary && !e.studentId) {
      const lrn = String(form.studentId || '').trim();
      if (!/^\d{12}$/.test(lrn)) e.studentId = { key: 'reg.errLrn' };
      else if (registered.some((u) => String(u.lrn || '') === lrn)) e.studentId = { key: 'reg.errLrnUsed' };
    }

    if (form.birthdate && new Date(form.birthdate) > new Date()) {
      e.birthdate = { key: 'reg.errBirth' };
    }

    if (form.password && form.password.length < 8) e.password = { key: 'reg.errPw8' };
    if (form.confirm !== form.password) e.confirm = { key: 'reg.errConfirm' };

    if (needsProof && !proof) e.proof = { key: 'reg.errProof' };
    if (!agree) e.agree = { key: 'reg.errAgree' };
    return e;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setFormError('');

    let registered = [];
    try {
      registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    } catch {
      registered = [];
    }

    const e = validate(registered);
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const email = form.email.trim().toLowerCase();
    if ([...users, ...registered].some((u) => u.email.toLowerCase() === email)) {
      setErrors({ email: { key: 'reg.errEmailUsed' } });
      return;
    }

    // Keep only the fields that belong to the chosen role
    const payload = {};
    fields.forEach((f) => {
      if (f.name === 'confirm') return;
      payload[f.name] = f.fixed ?? String(form[f.name] || '').trim();
    });

    const user = {
      ...payload,
      email,
      name: `${payload.firstName} ${payload.lastName}`,
      role, // student | employee | outsider | doctor | dentist | nurse | clerk
      group, // patient | staff
      level: isStudent ? level : '', // college | ids
      lrn: secondary ? payload.studentId : '',
      status: isStaff ? 'pending' : 'active',
      newStudent: collegeNew,
      // Proof of MSUN enrollment (COR for college freshmen, any official document for MSUN IDS)
      proof: needsProof ? proof : null,
      proofType: collegeNew ? 'COR' : secondary ? 'Proof of current enrollment (MSUN-IDS)' : null,
      proofStatus: needsProof ? 'pending' : null, // pending | approved | rejected
      createdAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem('registeredUsers', JSON.stringify([...registered, user]));
    } catch {
      setFormError('reg.errSave');
      return;
    }
    setDone(isStaff ? 'staff' : 'patient');
  }

  function renderField(f) {
    const id = f.name;
    const err = errors[f.name];
    const cls = `rg-input ${err ? 'error' : ''} ${f.fixed ? 'is-readonly' : ''}`;
    const required = !f.optional;

    let control;
    if (f.options) {
      control = (
        <select id={id} className={cls} value={form[id] || ''} onChange={(e) => set(id, e.target.value)}>
          <option value="">{f.blank ? t(f.blank) : t('reg.blank.default')}</option>
          {f.options.map((o) => <option key={o} value={o}>{tr(`opt.${o}`, o)}</option>)}
        </select>
      );
    } else if (f.kind === 'password') {
      control = (
        <div className="rg-pw">
          <input
            id={id}
            className={`${cls} has-toggle`}
            type={showPw[id] ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder={f.ph ? t(f.ph) : undefined}
            value={form[id] || ''}
            onChange={(e) => set(id, e.target.value)}
          />
          <button
            type="button"
            className="rg-eye"
            onClick={() => setShowPw((s) => ({ ...s, [id]: !s[id] }))}
            aria-label={showPw[id] ? t('login.hidePassword') : t('login.showPassword')}
          >
            <EyeIcon off={!!showPw[id]} />
          </button>
        </div>
      );
    } else {
      control = (
        <input
          id={id}
          className={cls}
          type={f.type || 'text'}
          inputMode={f.inputMode}
          placeholder={f.ph ? t(f.ph) : undefined}
          maxLength={f.max}
          readOnly={Boolean(f.fixed)}
          value={f.fixedKey ? t(f.fixedKey) : (form[id] || '')}
          onChange={(e) => set(id, f.inputMode === 'numeric' ? e.target.value.replace(/\D/g, '') : e.target.value)}
        />
      );
    }

    return (
      <div key={id} className={`rg-field span-${f.span || 1}`}>
        <label htmlFor={id}>
          {t(f.label)}
          {required && <span className="rg-req"> *</span>}
        </label>
        {control}
        {err && <div className="rg-error">{errText(err)}</div>}
      </div>
    );
  }

  const doneMessage =
    done === 'staff'
      ? t('reg.doneStaff')
      : needsProof
      ? t('reg.doneProof')
      : t('reg.doneDefault');

  const triggerText = !role
    ? t('reg.selectRole')
    : isStudent
    ? `${t(GROUPS[group].labelKey)} · ${t(`role.${role}`)}${level ? ` · ${LEVELS[level]}` : ''}`
    : `${t(GROUPS[group].labelKey)} · ${t(`role.${role}`)}`;

  return (
    <div className="rg-page">
      <div className="rg-wrap">
        {/* Language selector */}
        <div className="rg-lang">
          <LanguageSwitcher />
        </div>

        <h1 className="rg-title">{t('reg.title')}</h1>
        <p className="rg-sub">{t('reg.sub')}</p>

        <div className="rg-card">
          {done ? (
            <div className="rg-done">
              <h2>{t('reg.doneTitle')}</h2>
              <p>{doneMessage}</p>
              <Link to="/" className="rg-btn rg-btn-primary">{t('reg.goLogin')}</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {formError && <div className="rg-alert" role="alert">{t(formError)}</div>}

              {/* ----- "I am a" dropdown: Group > Role > (Student) School ----- */}
              <div className="rg-field rg-role" ref={menuRef}>
                <label>{t('reg.iAm')} <span className="rg-req">*</span></label>
                <button
                  type="button"
                  className={`rg-input rg-trigger ${errors.role ? 'error' : ''}`}
                  onClick={() => {
                    setMenuOpen((o) => !o);
                    setLevelMenuOpen(false);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={menuOpen}
                >
                  <span className={`rg-trigger-text ${role ? '' : 'rg-placeholder'}`}>
                    {triggerText}
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                {errors.role && <div className="rg-error">{errText(errors.role)}</div>}

                {menuOpen && (
                  <div className="rg-menu" role="listbox">
                    {Object.entries(GROUPS).map(([key, g]) => {
                      return (
                        <button
                          key={key}
                          type="button"
                          className={`rg-menu-item ${activeGroup === key ? 'active' : ''}`}
                          onMouseEnter={() => { setActiveGroup(key); setLevelMenuOpen(false); }}
                          onClick={() => { setActiveGroup(key); setLevelMenuOpen(false); }}
                        >
                          <span>{t(g.labelKey)}</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m9 6 6 6-6 6" />
                          </svg>
                        </button>
                      );
                    })}

                    <div className="rg-submenu">
                      <div className="rg-submenu-title">
                        {activeGroup === 'patient' ? t('reg.patientRoles') : t('reg.staffRoles')}
                      </div>
                      {GROUPS[activeGroup].roles.map((value) => {
                        const label = t(`role.${value}`);
                        // Student opens the third box instead of being picked right away
                        if (value === 'student') {
                          return (
                            <div key={value} className="rg-subwrap">
                              <button
                                type="button"
                                className={`rg-menu-item ${levelMenuOpen || role === value ? 'active' : ''} ${role === value ? 'selected' : ''}`}
                                onMouseEnter={() => setLevelMenuOpen(true)}
                                onClick={() => setLevelMenuOpen(true)}
                              >
                                <span>{label}</span>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="m9 6 6 6-6 6" />
                                </svg>
                              </button>

                              {levelMenuOpen && (
                                <div className="rg-submenu rg-submenu-2">
                                  <div className="rg-submenu-title">{t('reg.school')}</div>
                                  {Object.entries(LEVELS).map(([lv, lvLabel]) => (
                                    <button
                                      key={lv}
                                      type="button"
                                      className={`rg-menu-item ${role === 'student' && level === lv ? 'selected' : ''}`}
                                      onClick={() => pickRole('student', lv)}
                                    >
                                      {lvLabel}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        }
                        return (
                          <button
                            key={value}
                            type="button"
                            className={`rg-menu-item ${role === value ? 'selected' : ''}`}
                            onMouseEnter={() => setLevelMenuOpen(false)}
                            onClick={() => pickRole(value)}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* ----- Empty state, then the matching form ----- */}
              {!showForm ? (
                <div className="rg-empty">
                  <span className="rg-empty-icon"><UserPlusIcon size={22} /></span>
                  <strong>
                    {isStudent ? t('reg.emptyStudentTitle') : t('reg.emptyTitle')}
                  </strong>
                  <span>
                    {isStudent ? t('reg.emptyStudentText') : t('reg.emptyText')}
                  </span>
                </div>
              ) : (
                <>
                  {showNewStudentBox && (
                    <label className="rg-check rg-check-box">
                      <input
                        type="checkbox"
                        checked={newStudent}
                        onChange={(e) => {
                          setNewStudent(e.target.checked);
                          if (!e.target.checked) setProof(null);
                        }}
                      />
                      <span>
                        <strong>{t('reg.newStudentTitle')}</strong>
                        {t('reg.newStudentText')}
                      </span>
                    </label>
                  )}

                  {/* COR upload (college freshmen) sits above the fields */}
                  {collegeNew && (
                    <div className="rg-field">
                      <label htmlFor="proof">
                        {t('reg.uploadCor')}
                        <span className="rg-req"> *</span>
                      </label>
                      <label htmlFor="proof" className={`rg-upload ${errors.proof ? 'error' : ''}`}>
                        <input id="proof" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleProof} />
                        <FileIcon size={16} />
                        <span>{proof ? proof.name : t('reg.uploadChoose', { mb: maxProofMB })}</span>
                      </label>
                      {errors.proof && <div className="rg-error">{errText(errors.proof)}</div>}
                      <div className="rg-note rg-note-info rg-note-tight">
                        <InfoIcon size={15} />
                        {t('reg.corNote')}
                      </div>
                    </div>
                  )}

                  <div className="rg-grid">{fields.map(renderField)}</div>

                  {/* Proof of enrollment (MSUN IDS) sits below the fields */}
                  {secondary && (
                    <div className="rg-proof">
                      <label htmlFor="proof" className="rg-proof-title">
                        {t('reg.proofTitle')}<span className="rg-req"> *</span>
                      </label>
                      <p className="rg-proof-desc">
                        {t('reg.proofDesc')}
                      </p>
                      <label htmlFor="proof" className={`rg-upload rg-upload-lg ${errors.proof ? 'error' : ''}`}>
                        <input id="proof" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleProof} />
                        <FileIcon size={22} />
                        <strong>{proof ? proof.name : t('reg.proofUpload')}</strong>
                        <small>{t('reg.proofSmall', { mb: maxProofMB })}</small>
                      </label>
                      {errors.proof && <div className="rg-error">{errText(errors.proof)}</div>}

                      <div className="rg-accepted">
                        <strong>{t('reg.accepted')}</strong>
                        <div className="rg-accepted-cols">
                          <ul>{ACCEPTED_DOCS_LEFT.map((d) => <li key={d}>{t(d)}</li>)}</ul>
                          <ul>{ACCEPTED_DOCS_RIGHT.map((d) => <li key={d}>{t(d)}</li>)}</ul>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ----- Footer ----- */}
              <div className="rg-foot">
                <div>
                  <label className="rg-check rg-check-inline">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                    <span>
                      {t('reg.agreePrefix')}{' '}
                      <button
                        type="button"
                        className="rg-linkbtn"
                        onClick={(e) => {
                          // Open the notice without ticking the checkbox
                          e.preventDefault();
                          e.stopPropagation();
                          setShowPrivacy(true);
                        }}
                      >
                        {t('reg.agreeLink')}
                      </button>{' '}
                      <span className="rg-req">*</span>
                    </span>
                  </label>
                  {errors.agree && <div className="rg-error">{errText(errors.agree)}</div>}
                </div>
                <div className="rg-actions">
                  <button type="button" className="rg-btn rg-btn-ghost" onClick={() => navigate('/')}>{t('common.cancel')}</button>
                  <button type="submit" className="rg-btn rg-btn-primary">
                    <UserPlusIcon size={16} />
                    {t('reg.submit')}
                  </button>
                </div>
              </div>

              <p className="rg-login">
                {t('reg.haveAccount')} <Link to="/">{t('reg.login')}</Link>
              </p>
            </form>
          )}
        </div>
      </div>

      {/* ===== Data Privacy Notice pop-up ===== */}
      {showPrivacy && (
        <div className="rg-modal-backdrop" onClick={() => setShowPrivacy(false)}>
          <div
            className="rg-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rg-priv-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rg-modal-bar">
              <h2 id="rg-priv-title">{t('reg.privTitle')}</h2>
              <button
                type="button"
                className="rg-modal-x"
                onClick={() => setShowPrivacy(false)}
                aria-label={t('common.close')}
              >
                ×
              </button>
            </div>

            <div className="rg-modal-scroll">
              <div className="rg-modal-brand">
                <img src={logo} alt="" className="rg-modal-logo" />
                <div>
                  <strong className="rg-modal-ims">IMS</strong>
                  <span>{t('reg.privOrg')}</span>
                </div>
              </div>

              <p className="rg-modal-intro">{t('reg.privIntro')}</p>

              {PRIVACY_SECTIONS.map((s) => {
                const SectionIcon = PRIV_ICONS[s.icon];
                return (
                  <section key={s.title} className="rg-priv-sec">
                    <span className="rg-priv-ic"><SectionIcon size={20} /></span>
                    <div>
                      <h3>{t(s.title)}</h3>
                      <p>{t(s.body)}</p>
                    </div>
                  </section>
                );
              })}

              <div className="rg-modal-contact">
                <InfoIcon size={18} />
                <div>
                  <span>{t('reg.privContact')}</span>
                  <strong>{t('reg.privEmail')}</strong>
                </div>
              </div>

              <label className="rg-check rg-modal-read">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => {
                    setAgree(e.target.checked);
                    if (e.target.checked) setErrors((x) => ({ ...x, agree: undefined }));
                  }}
                />
                <strong>{t('reg.privRead')}</strong>
              </label>
            </div>

            <div className="rg-modal-foot">
              <button type="button" className="rg-btn rg-btn-primary" onClick={() => setShowPrivacy(false)}>
                {t('reg.privClose')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}