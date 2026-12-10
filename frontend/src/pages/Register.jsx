import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { users } from '../data/mockData';
import Header from '../components/Header';
import Modal from '../components/Modal';
import EyeIcon from '../components/EyeIcon';
import DepartmentPicker from '../components/DepartmentPicker';
import SheetPicker from '../components/SheetPicker';

const courses = [
  'Bachelor of Science in Nursing',
  'Bachelor of Elementary Education',
  'Bachelor of Secondary Education – Major in English',
  'Bachelor of Secondary Education – Major in Mathematics',
  'Bachelor of Secondary Education – Major in Sciences',
  'Bachelor of Science in Business Administration – Major in Marketing Management',
  'Bachelor of Science in Business Administration – Major in Human Resource Management',
  'Bachelor of Science in Hospitality Management',
  'Bachelor of Science in Information Technology – Major in Database Systems',
  'Bachelor of Science in Marine Science',
  'Bachelor of Science in Agriculture – Major in Agronomy',
  'Bachelor of Science in Agriculture – Major in Animal Science',
  'Bachelor of Science in Forestry',
  'Bachelor of Science in Environmental Sciences',
  'Bachelor of Science in Fisheries',
  'Diploma in Fisheries Technology – Major in Aquaculture',
  'Diploma in Fisheries Technology – Major in Fish Processing',
  'Master of Science in Aquaculture',
  'Master of Science in Marine Biology',
  'Master of Science in Environmental Science',
  'Master in Sustainable Development Studies',
  'Master of Science Education in General Science',
  'Master of Science Education in Secondary Mathematics',
  'Doctor of Philosophy in Aquaculture',
  'Doctor of Philosophy in Marine Science',
  'Doctor in Sustainable Development Studies',
];
const yearLevels = ['First Year', 'Second Year', 'Third Year', 'Fourth Year'];
const departments = {
  'Academic Departments': ['Marine Science', 'Fisheries', 'Agriculture', 'Forestry', 'Environmental Science', 'Nursing', 'Education', 'Business Administration', 'Hospitality Management', 'Information Technology'],
  'Administrative Offices': ['Office of the Chancellor', 'Human Resource Management Office', 'Accounting Office', 'Budget Office', "Cashier's Office", 'Supply and Property Office', 'Planning and Development Office', 'ICT / MIS Office'],
  'Academic Support & Student Services': ["Registrar's Office", 'Library', 'Guidance and Counseling Office', 'Student Affairs Office', 'Health Services / Clinic', 'Security Office'],
};

// Demo "already existing" account, like the Figma error screen
const takenEmails = ['maria.santos@msun.edu.ph'];
const takenIds = ['2022-0142'];

function PasswordField({ label, value, onChange, error, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label>{label} *</label>
      <div className="password-wrap">
        <input
          className={`input ${error ? 'error' : ''}`}
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
        <button
          type="button"
          className="toggle"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          <EyeIcon off={show} />
        </button>
      </div>
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    lastName: '', firstName: '', middleInitial: '', email: '', idNumber: '', role: 'Student',
    phone: '', birthdate: '', sex: '', address: '',
    course: '', year: '', department: '', position: '',
    password: '', confirm: '', agree: false,
  });
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [success, setSuccess] = useState(false);

  const isStudent = form.role === 'Student';

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    const req = 'This field is required.';
    if (!form.lastName.trim()) e.lastName = req;
    if (!form.firstName.trim()) e.firstName = req;
    if (form.middleInitial && !/^[A-Za-z]$/.test(form.middleInitial)) e.middleInitial = 'Use one letter only.';
    if (!form.email.trim()) e.email = req;
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Please enter a valid email address.';
    if (!form.idNumber.trim()) e.idNumber = req;
    if (!form.phone.trim()) e.phone = req;
    else if (!/^09\d{9}$/.test(form.phone.replace(/\s|-/g, ''))) e.phone = 'Enter a valid number, e.g. 09XX XXX XXXX.';
    if (!form.birthdate) e.birthdate = req;
    else if (new Date(form.birthdate) > new Date()) e.birthdate = 'Birthdate cannot be in the future.';
    if (!form.sex) e.sex = 'Please select your sex.';
    if (!form.address.trim()) e.address = req;
    if (isStudent) {
      if (!form.course) e.course = 'Please select your course.';
      if (!form.year) e.year = 'Please select your year level.';
    } else {
      if (!form.department) e.department = 'Please select your department / office.';
      if (!form.position.trim()) e.position = req;
    }
    if (!form.password) e.password = req;
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    if (!form.confirm) e.confirm = req;
    else if (form.confirm !== form.password) e.confirm = 'Passwords do not match.';
    if (!form.agree) e.agree = 'You must agree to the Data Privacy Notice.';
    return e;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    const e = validate();

    // Duplicate checks (only if the fields are otherwise filled in)
    const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const email = form.email.trim().toLowerCase();
    const idNum = form.idNumber.trim();
    if (!e.email) {
      const exists = [...users, ...registered].some((u) => u.email.toLowerCase() === email) || takenEmails.includes(email);
      if (exists) e.email = 'This email already exists.';
    }
    if (!e.idNumber) {
      const exists = registered.some((u) => u.idNumber === idNum) || takenIds.includes(idNum);
      if (exists) e.idNumber = 'This Student ID or Employee ID already exists.';
    }

    setErrors(e);
    if (Object.keys(e).length > 0) {
      setBanner('Please complete the required fields.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setBanner('');

    const mi = form.middleInitial.trim().toUpperCase();
    const firstName = form.firstName.trim();
    const name = `${form.lastName.trim()}, ${firstName}${mi ? ' ' + mi + '.' : ''}`;

    registered.push({
      email, password: form.password, role: 'patient', name, firstName,
      idNumber: idNum, userType: form.role,
      phone: form.phone.trim(), birthdate: form.birthdate, sex: form.sex, address: form.address.trim(),
      course: isStudent ? form.course : '', year: isStudent ? form.year : '',
      department: !isStudent ? form.department : '', position: !isStudent ? form.position : '',
    });
    localStorage.setItem('registeredUsers', JSON.stringify(registered));
    setSuccess(true);
  }

  return (
    <>
      <Header />
      <div className="page register-page">
        <h1 className="form-title">Patient Registration</h1>
        <p className="form-sub">Create your account</p>

        {banner && <div className="alert-error">{banner}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
          <div className="field">
            <label>Last name *</label>
            <input
              className={`input ${errors.lastName ? 'error' : ''}`}
              placeholder="e.g. Dela Cruz"
              value={form.lastName}
              onChange={(e) => set('lastName', e.target.value)}
            />
            {errors.lastName && <div className="field-error">{errors.lastName}</div>}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <div className="field" style={{ flex: 1 }}>
              <label>First name *</label>
              <input
                className={`input ${errors.firstName ? 'error' : ''}`}
                placeholder="e.g. Juan"
                value={form.firstName}
                onChange={(e) => set('firstName', e.target.value)}
              />
              {errors.firstName && <div className="field-error">{errors.firstName}</div>}
            </div>

            <div className="field" style={{ width: 80 }}>
              <label>M.I.</label>
              <input
                className={`input ${errors.middleInitial ? 'error' : ''}`}
                placeholder="A"
                maxLength={1}
                value={form.middleInitial}
                onChange={(e) => set('middleInitial', e.target.value.toUpperCase())}
              />
              {errors.middleInitial && <div className="field-error">{errors.middleInitial}</div>}
            </div>
          </div>

          <div className="field">
            <label>Email address *</label>
            <input
              className={`input ${errors.email ? 'error' : ''}`}
              type="email"
              placeholder="e.g. juan@msun.edu.ph or juan@gmail.com"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
            />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>

          <div className="field">
            <label>Student / Employee ID *</label>
            <input
              className={`input ${errors.idNumber ? 'error' : ''}`}
              placeholder="e.g. 2022-0142"
              value={form.idNumber}
              onChange={(e) => set('idNumber', e.target.value)}
            />
            {errors.idNumber && <div className="field-error">{errors.idNumber}</div>}
          </div>

          <div className="field">
            <label>Phone *</label>
            <input
              className={`input ${errors.phone ? 'error' : ''}`}
              type="tel"
              placeholder="09XX XXX XXXX"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
            />
            {errors.phone && <div className="field-error">{errors.phone}</div>}
          </div>

          <div className="field">
            <label>Birthdate *</label>
            <input
              className={`input ${errors.birthdate ? 'error' : ''}`}
              type="date"
              value={form.birthdate}
              onChange={(e) => set('birthdate', e.target.value)}
            />
            {errors.birthdate && <div className="field-error">{errors.birthdate}</div>}
          </div>

          <div className="field">
            <label>Sex *</label>
            <select
              className={`input ${errors.sex ? 'error' : ''}`}
              value={form.sex}
              onChange={(e) => set('sex', e.target.value)}
            >
              <option value="">Select…</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            {errors.sex && <div className="field-error">{errors.sex}</div>}
          </div>

          <div className="field">
            <label>Address *</label>
            <input
              className={`input ${errors.address ? 'error' : ''}`}
              placeholder="Street, Barangay, City"
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
            />
            {errors.address && <div className="field-error">{errors.address}</div>}
          </div>

          <div className="field span-2">
            <label>I am a *</label>
            <div className="radio-row">
              <label>
                <input type="radio" checked={isStudent} onChange={() => set('role', 'Student')} /> Student
              </label>
              <label>
                <input type="radio" checked={!isStudent} onChange={() => set('role', 'Employee')} /> Employee
              </label>
            </div>
          </div>

          {isStudent ? (
            <>
              <div className="field">
                <label>Course (students only) *</label>
                <select
                  className={`input ${errors.course ? 'error' : ''}`}
                  value={form.course}
                  onChange={(e) => set('course', e.target.value)}
                >
                  <option value="">Select course</option>
                  {courses.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.course && <div className="field-error">{errors.course}</div>}
              </div>
              <div className="field">
                <label>Year level (students only) *</label>
                <select
                  className={`input ${errors.year ? 'error' : ''}`}
                  value={form.year}
                  onChange={(e) => set('year', e.target.value)}
                >
                  <option value="">Select year level</option>
                  {yearLevels.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                {errors.year && <div className="field-error">{errors.year}</div>}
              </div>
              
            </>
          ) : (
            <>
              <div className="field">
                <label>Department / Office *</label>
                <DepartmentPicker
                  value={form.department}
                  onChange={(v) => set('department', v)}
                  error={errors.department}
                />
                {errors.department && <div className="field-error">{errors.department}</div>}
              </div>

              <div className="field">
                <label>Position / Designation *</label>
                <input
                  className={`input ${errors.position ? 'error' : ''}`}
                  placeholder="e.g. Instructor"
                  value={form.position}
                  onChange={(e) => set('position', e.target.value)}
                />
                {errors.position && <div className="field-error">{errors.position}</div>}
              </div>
              <div className="note span-2">Department and position are required for employees.</div>
            </>
          )}

          <PasswordField
            label="Password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            error={errors.password}
          />
          <PasswordField
            label="Confirm password"
            placeholder="Re-enter your password"
            value={form.confirm}
            onChange={(e) => set('confirm', e.target.value)}
            error={errors.confirm}
          />

          <label className="check-row span-2">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(e) => set('agree', e.target.checked)}
            />
            I agree to the Data Privacy Notice *
          </label>
          {errors.agree && <div className="field-error span-2" style={{ marginBottom: 10 }}>{errors.agree}</div>}

          <button type="submit" className="btn btn-primary span-2" style={{ marginTop: 10 }}>
            Create Account
          </button>
          </div>
        </form>

        <p className="muted-text">Already registered?</p>
        <button className="btn btn-outline" onClick={() => navigate('/')}>Back to Login</button>
      </div>

      {success && (
        <Modal onClose={() => {}}>
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 48, height: 48, borderRadius: '50%', background: '#e3f0ea',
                color: '#1f6b4f', fontSize: 24, display: 'flex', alignItems: 'center',
                justifyContent: 'center', margin: '0 auto 10px',
              }}
            >
              ✓
            </div>
            <h3 style={{ margin: '0 0 4px' }}>Account created successfully!</h3>
            <p style={{ fontSize: 13, color: '#6b7c74', margin: '4px 0 16px' }}>
              Your patient account has been created. You may now log in.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              Go to Login
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}