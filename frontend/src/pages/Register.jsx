import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { users } from '../data/mockData';
import EyeIcon from '../components/EyeIcon';
import '../register.css';

/* ---------- EDIT THESE LISTS to match your school ---------- */
import { COURSES, DEPARTMENTS } from '../data/schoolLists';

/* The third box in the "I am a" menu (Patient > Student > ...) */
const LEVELS = {
  college: 'MSUN College',
  ids: 'MSUN IDS',
};
const YEAR_LEVELS = {
  college: ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'],
  ids: ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
};

const ACCEPTED_DOCS_LEFT = ['Certificate of Enrollment', 'Official Registration Form', 'Student ID'];
const ACCEPTED_DOCS_RIGHT = ['Notice of Admission (for incoming Grade 7)', 'School-issued proof of enrollment'];

/* ---------- The "I am a" menu ---------- */
const GROUPS = {
  patient: {
    label: 'Patient',
    roles: [
      ['student', 'Student'],
      ['employee', 'Employee'],
      ['outsider', 'Outsider'],
    ],
  },
  staff: {
    label: 'Infirmary Staff',
    roles: [
      ['doctor', 'Doctor'],
      ['dentist', 'Dentist'],
      ['nurse', 'Nurse'],
      ['clerk', 'Clerk'],
    ],
  },
};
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

/* ---------- Fields that change with the role ---------- */
const ROLE_EXTRAS = {
  employee: [
    { name: 'employeeId', label: 'Employee ID', ph: 'e.g. E-00871' },
    { name: 'department', label: 'Department / Office', options: DEPARTMENTS, blank: 'Select department' },
    { name: 'position', label: 'Position / Designation', ph: 'e.g. Instructor' },
  ],
  outsider: [],
};

/* Student-specific fields depend on the school level */
function studentExtras(level, newStudent) {
  if (level === 'ids') {
    return [
      { name: 'studentId', label: 'LRN', ph: 'e.g. 123456789012', max: 12, inputMode: 'numeric' },
      { name: 'yearLevel', label: 'Grade Level', options: YEAR_LEVELS.ids, blank: 'Select grade level' },
    ];
  }
  return [
    {
      name: 'studentId',
      label: 'Student ID',
      ph: newStudent ? 'Leave blank if not yet assigned' : 'e.g. 2024-00123',
      optional: newStudent,
    },
    { name: 'course', label: 'Course', options: COURSES, blank: 'Select course' },
    { name: 'yearLevel', label: 'Year Level', options: YEAR_LEVELS.college, blank: 'Select year level' },
  ];
}

function buildFields(role, ctx) {
  const { level, newStudent } = ctx;
  const staff = groupOf(role) === 'staff';
  const secondary = role === 'student' && level === 'ids';
  const msunEmail = staff || role === 'employee' || (role === 'student' && level === 'college' && !newStudent);

  const common = [
    { name: 'lastName', label: 'Last Name', ph: 'e.g. Dela Cruz', span: 1 },
    { name: 'firstName', label: 'First Name', ph: 'e.g. Juan', span: 1 },
    { name: 'mi', label: 'Middle Initial', ph: 'M.I.', span: 1, optional: true, max: 2 },
    { name: 'sex', label: 'Sex', options: ['Male', 'Female'], blank: 'Select', span: 1 },
    {
      name: 'email',
      label: msunEmail ? 'Official MSUN Email' : 'Email Address',
      ph: msunEmail ? 'you@msun.edu.ph' : 'you@gmail.com',
      type: 'email',
      span: 2,
    },
    { name: 'phone', label: 'Phone Number', ph: '09XX XXX XXXX', type: 'tel', span: 1 },
    { name: 'birthdate', label: 'Birthdate', type: 'date', span: 1 },
    { name: 'address', label: 'Full Address', ph: 'House/Unit No., Street, Barangay, City/Municipality, Province', span: 2 },
  ];

  let extras = [];
  if (role === 'student') extras = studentExtras(level, newStudent);
  else if (staff) {
    extras = [
      { name: 'staffId', label: 'Staff ID', ph: 'e.g. STF-00012' },
      { name: 'position', label: 'Position', fixed: ROLE_LABEL[role] },
    ];
  } else extras = ROLE_EXTRAS[role] || [];
  extras = extras.map((f) => ({ ...f, span: 1 }));

  const guardian = secondary
    ? [
        { name: 'guardianName', label: 'Parent/Guardian', ph: 'Full name of parent or guardian', span: 1 },
        { name: 'guardianPhone', label: 'Parent/Guardian Contact Number', ph: '09XX XXX XXXX', type: 'tel', span: 1 },
      ]
    : [];

  const security = [
    { name: 'password', label: 'Password', ph: 'At least 8 characters', kind: 'password', span: 1 },
    { name: 'confirm', label: 'Confirm Password', ph: 'Re-enter your password', kind: 'password', span: 1 },
  ];

  return [...common, ...extras, ...guardian, ...security];
}

export default function Register() {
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
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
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
      setErrors((e) => ({ ...e, proof: `File is too large. Maximum is ${maxProofMB} MB.` }));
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
      e.role = 'Please choose your role';
      return e;
    }
    if (isStudent && !level) {
      e.role = 'Please choose MSUN College or MSUN IDS';
      return e;
    }

    fields.forEach((f) => {
      const v = String(form[f.name] || '').trim();
      if (!f.optional && !f.fixed && !v) e[f.name] = `${f.label} is required`;
    });

    const email = (form.email || '').trim();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = 'Please enter a valid email address';

    ['phone', 'guardianPhone'].forEach((k) => {
      const p = (form[k] || '').replace(/\s/g, '');
      if (p && !/^09\d{9}$/.test(p)) e[k] = 'Use the format 09XX XXX XXXX';
    });

    // LRN is 12 digits and can only belong to one account
    if (secondary && !e.studentId) {
      const lrn = String(form.studentId || '').trim();
      if (!/^\d{12}$/.test(lrn)) e.studentId = 'LRN must be 12 digits';
      else if (registered.some((u) => String(u.lrn || '') === lrn)) e.studentId = 'This LRN is already registered';
    }

    if (form.birthdate && new Date(form.birthdate) > new Date()) {
      e.birthdate = 'Birthdate cannot be in the future';
    }

    if (form.password && form.password.length < 8) e.password = 'At least 8 characters';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';

    if (needsProof && !proof) e.proof = 'Please upload your proof of enrollment';
    if (!agree) e.agree = 'You must agree to the Data Privacy Notice';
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
      setErrors({ email: 'This email is already registered' });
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
      setFormError('Could not save your account (the uploaded file may be too large). Try a smaller file.');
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
          <option value="">{f.blank || 'Select…'}</option>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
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
            placeholder={f.ph}
            value={form[id] || ''}
            onChange={(e) => set(id, e.target.value)}
          />
          <button
            type="button"
            className="rg-eye"
            onClick={() => setShowPw((s) => ({ ...s, [id]: !s[id] }))}
            aria-label={showPw[id] ? 'Hide password' : 'Show password'}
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
          placeholder={f.ph}
          maxLength={f.max}
          readOnly={Boolean(f.fixed)}
          value={f.fixed ?? (form[id] || '')}
          onChange={(e) => set(id, f.inputMode === 'numeric' ? e.target.value.replace(/\D/g, '') : e.target.value)}
        />
      );
    }

    return (
      <div key={id} className={`rg-field span-${f.span || 1}`}>
        <label htmlFor={id}>
          {f.label}
          {required && <span className="rg-req"> *</span>}
        </label>
        {control}
        {err && <div className="rg-error">{err}</div>}
      </div>
    );
  }

  const doneMessage =
    done === 'staff'
      ? 'Your staff account is awaiting approval by the infirmary administrator. You can sign in once it is approved.'
      : needsProof
      ? 'You can sign in now. The infirmary staff will review your uploaded document to confirm you are an MSUN student. MSUN student benefits apply once you are verified.'
      : 'You can now sign in with your email and password.';

  const triggerText = !role
    ? 'Select role'
    : isStudent
    ? `${GROUPS[group].label} · ${ROLE_LABEL[role]}${level ? ` · ${LEVELS[level]}` : ''}`
    : `${GROUPS[group].label} · ${ROLE_LABEL[role]}`;

  return (
    <div className="rg-page">
      <div className="rg-wrap">
        <h1 className="rg-title">Register Account</h1>
        <p className="rg-sub">Choose your role and fill in the required information.</p>

        <div className="rg-card">
          {done ? (
            <div className="rg-done">
              <h2>Account created!</h2>
              <p>{doneMessage}</p>
              <Link to="/" className="rg-btn rg-btn-primary">Go to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {formError && <div className="rg-alert" role="alert">{formError}</div>}

              {/* ----- "I am a" dropdown: Group > Role > (Student) School ----- */}
              <div className="rg-field rg-role" ref={menuRef}>
                <label>I am a <span className="rg-req">*</span></label>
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
                {errors.role && <div className="rg-error">{errors.role}</div>}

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
                          <span>{g.label}</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m9 6 6 6-6 6" />
                          </svg>
                        </button>
                      );
                    })}

                    <div className="rg-submenu">
                      <div className="rg-submenu-title">
                        {activeGroup === 'patient' ? 'Patient roles' : 'Infirmary staff roles'}
                      </div>
                      {GROUPS[activeGroup].roles.map(([value, label]) => {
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
                                  <div className="rg-submenu-title">School</div>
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
                    {isStudent ? 'Choose MSUN College or MSUN IDS to continue' : 'Choose your role to see the registration form'}
                  </strong>
                  <span>
                    {isStudent
                      ? 'MSUN College and MSUN IDS students register here.'
                      : 'Patients can register as a Student, Employee or Outsider. Infirmary staff register as a Doctor, Dentist, Nurse or Clerk.'}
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
                        <strong>I am a new student (freshman)</strong>
                        I do not have a university email or student ID yet. I will upload my COR instead.
                      </span>
                    </label>
                  )}

                  {/* COR upload (college freshmen) sits above the fields */}
                  {collegeNew && (
                    <div className="rg-field">
                      <label htmlFor="proof">
                        Upload your COR (Certificate of Registration)
                        <span className="rg-req"> *</span>
                      </label>
                      <label htmlFor="proof" className={`rg-upload ${errors.proof ? 'error' : ''}`}>
                        <input id="proof" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleProof} />
                        <FileIcon size={16} />
                        <span>{proof ? proof.name : `Click to choose a file (PDF, JPG or PNG, max ${maxProofMB} MB)`}</span>
                      </label>
                      {errors.proof && <div className="rg-error">{errors.proof}</div>}
                      <div className="rg-note rg-note-info rg-note-tight">
                        <InfoIcon size={15} />
                        The infirmary staff will check your COR to confirm that you are an MSUN student.
                      </div>
                    </div>
                  )}

                  <div className="rg-grid">{fields.map(renderField)}</div>

                  {/* Proof of enrollment (MSUN IDS) sits below the fields */}
                  {secondary && (
                    <div className="rg-proof">
                      <label htmlFor="proof" className="rg-proof-title">
                        Proof of Current Enrollment (MSUN-IDS)<span className="rg-req"> *</span>
                      </label>
                      <p className="rg-proof-desc">
                        Upload any official document confirming your enrollment at MSUN Integrated Developmental School.
                      </p>
                      <label htmlFor="proof" className={`rg-upload rg-upload-lg ${errors.proof ? 'error' : ''}`}>
                        <input id="proof" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleProof} />
                        <FileIcon size={22} />
                        <strong>{proof ? proof.name : 'Click to upload a document'}</strong>
                        <small>PDF, JPG or PNG · Maximum {maxProofMB} MB</small>
                      </label>
                      {errors.proof && <div className="rg-error">{errors.proof}</div>}

                      <div className="rg-accepted">
                        <strong>Accepted documents:</strong>
                        <div className="rg-accepted-cols">
                          <ul>{ACCEPTED_DOCS_LEFT.map((d) => <li key={d}>{d}</li>)}</ul>
                          <ul>{ACCEPTED_DOCS_RIGHT.map((d) => <li key={d}>{d}</li>)}</ul>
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
                      I agree to the <strong>Data Privacy Notice</strong>{' '}
                      <span className="rg-req">*</span>
                    </span>
                  </label>
                  {errors.agree && <div className="rg-error">{errors.agree}</div>}
                </div>
                <div className="rg-actions">
                  <button type="button" className="rg-btn rg-btn-ghost" onClick={() => navigate('/')}>Cancel</button>
                  <button type="submit" className="rg-btn rg-btn-primary">
                    <UserPlusIcon size={16} />
                    Register Account
                  </button>
                </div>
              </div>

              <p className="rg-login">
                Already have an account? <Link to="/">Login</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}