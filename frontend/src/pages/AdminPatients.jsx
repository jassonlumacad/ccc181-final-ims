import { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import { getPatients, addPatient, updatePatient } from '../data/patientsStore';
import '../admin-appointments.css';
import '../admin-patients.css';

const REQUIRED = 'This field is required.';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  idNumber: '',
  type: 'Student',
  courseYear: '',
  ageSex: '',
  contact: '',
  bloodType: '',
  allergies: '',
  emergency: '',
};

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// The form fields, in the same order as the Figma (two per row)
const FIELDS = [
  { key: 'fullName', label: 'Full Name', placeholder: 'Juan Dela Cruz', required: true },
  { key: 'email', label: 'University Email', placeholder: 'juan.delacruz@msunaawan.edu.ph', required: true },
  { key: 'idNumber', label: 'Student / Employee ID', placeholder: '2024-00123', required: true },
  { key: 'type', label: 'Patient Type', select: ['Student', 'Employee'] },
  { key: 'courseYear', label: 'Course / Year Level', placeholder: 'BSIT - 3rd Year' },
  { key: 'ageSex', label: 'Age / Sex', placeholder: '21 / Male' },
  { key: 'contact', label: 'Contact No.', placeholder: '0912 345 6789' },
  { key: 'bloodType', label: 'Blood Type', select: BLOOD_TYPES, blank: 'Select…' },
  { key: 'allergies', label: 'Known Allergies', placeholder: 'Penicillin' },
  { key: 'emergency', label: 'Emergency Contact', placeholder: 'Maria Dela Cruz - 0917 111 2222' },
];

// Returns an object with one message per field that has a problem
function validate(form, patients, editingId) {
  const errors = {};
  const others = patients.filter((p) => p.id !== editingId);

  if (!form.fullName.trim()) errors.fullName = REQUIRED;

  if (!form.email.trim()) errors.email = REQUIRED;
  else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Please enter a valid email.';
  else if (others.some((p) => p.email.toLowerCase() === form.email.trim().toLowerCase())) {
    errors.email = 'Duplicate information found.';
  }

  if (!form.idNumber.trim()) errors.idNumber = REQUIRED;
  else if (others.some((p) => p.idNumber.toLowerCase() === form.idNumber.trim().toLowerCase())) {
    errors.idNumber = 'Duplicate information found.';
  }

  return errors;
}

export default function AdminPatients() {
  const [patients, setPatients] = useState(() => getPatients());
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [modal, setModal] = useState(null); // null, { mode: 'add' } or { mode: 'edit', patient }
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState('');

  // The green message disappears by itself
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // The visible rows are worked out from the full list every time
  const q = search.trim().toLowerCase();
  const rows = patients.filter((p) => {
    if (typeFilter !== 'all' && p.type !== typeFilter) return false;
    if (q && !`${p.fullName} ${p.idNumber}`.toLowerCase().includes(q)) return false;
    return true;
  });

  function openAdd() {
    setForm(EMPTY_FORM);
    setErrors({});
    setModal({ mode: 'add' });
  }

  function openEdit(patient) {
    const values = {};
    Object.keys(EMPTY_FORM).forEach((k) => { values[k] = patient[k] || ''; });
    setForm(values);
    setErrors({});
    setModal({ mode: 'edit', patient });
  }

  function closeModal() {
    setModal(null);
  }

  function handleChange(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: '' }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const editingId = modal.mode === 'edit' ? modal.patient.id : null;

    const found = validate(form, patients, editingId);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // Remove extra spaces before saving
    const clean = {};
    Object.keys(form).forEach((k) => { clean[k] = form[k].trim(); });

    if (modal.mode === 'add') {
      setPatients(addPatient(clean));
      setToast('Patient record added successfully.');
    } else {
      setPatients(updatePatient(editingId, clean));
      setToast('Patient information updated successfully.');
    }
    setModal(null);
  }

  const isEdit = modal?.mode === 'edit';

  return (
    <div>
      {toast && (
        <div className="appt-toast" role="status">
          <strong>{toast}</strong>
        </div>
      )}

      <div className="pt-head">
        <div>
          <h1 className="admin-title">Patient Records</h1>
          <p className="admin-subtitle">Search, view, add and update patient information</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Patient</button>
      </div>

      <div className="pt-filters">
        <input
          className="input"
          type="search"
          placeholder="Search by name or ID..."
          aria-label="Search by name or ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input"
          aria-label="Filter by patient type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All types</option>
          <option value="Student">Student</option>
          <option value="Employee">Employee</option>
        </select>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <div className="pt-empty">
            <h3>No patient records found.</h3>
            <p>There are no records to display.</p>
          </div>
        ) : (
          <div className="pt-table-wrap">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Course / Year</th>
                  <th>Last Visit</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td>{p.idNumber}</td>
                    <td>{p.fullName}</td>
                    <td>{p.type}</td>
                    <td>{p.courseYear || '-'}</td>
                    <td>{p.lastVisit || '-'}</td>
                    <td>
                      <div className="pt-actions">
                        <button className="btn btn-primary" onClick={() => openEdit(p)}>Update</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="pt-footer">Showing {rows.length} of {patients.length}</p>

      {modal && (
        <Modal onClose={closeModal}>
          <form className="pt-form" onSubmit={handleSubmit} noValidate>
            <h3 className="logout-title">{isEdit ? 'Update Patient Information' : 'Add Patient'}</h3>
            <p className="logout-text" style={{ marginBottom: 14 }}>
              {isEdit ? "Edit the patient's information below." : "Enter the patient's information."}
            </p>

            <div className="pt-grid">
              {FIELDS.map((f) => (
                <div className="field" key={f.key}>
                  <label htmlFor={`pt-${f.key}`}>{f.label}</label>
                  {f.select ? (
                    <select
                      id={`pt-${f.key}`}
                      className="input"
                      value={form[f.key]}
                      onChange={(e) => handleChange(f.key, e.target.value)}
                    >
                      {f.blank && <option value="">{f.blank}</option>}
                      {f.select.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`pt-${f.key}`}
                      className={`input ${errors[f.key] ? 'error' : ''}`}
                      type="text"
                      placeholder={f.placeholder}
                      value={form[f.key]}
                      onChange={(e) => handleChange(f.key, e.target.value)}
                    />
                  )}
                  {errors[f.key] && <div className="pt-error">{errors[f.key]}</div>}
                </div>
              ))}
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary">
                {isEdit ? 'Save Changes' : 'Save Patient'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}