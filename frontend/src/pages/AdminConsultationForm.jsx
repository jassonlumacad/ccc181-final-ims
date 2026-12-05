import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getConsultation, saveConsultation } from '../data/appointmentStore';
import { findPatient, patientName } from '../data/patientLookup';
import { useAppointment } from '../data/useAppointment';
import '../admin-appointments.css';

const REQUIRED = 'This field is required.';
const INVALID = 'Please enter a valid value.';
const VITAL = /^\d+(\.\d+)?\s*[A-Za-z°/%]*$/;
const BP = /^\d{2,3}\s*\/\s*\d{2,3}(\s*mmHg)?$/i;

const EMPTY = {
  idNo: '', course: '', ageSex: '',
  complaint: '',
  bp: '', temp: '', pulse: '', resp: '', weight: '', height: '',
  general: '', heent: '', chest: '', heart: '', abdomen: '', skin: '',
  diagnosis: '', treatment: '', remarks: '',
};

function validate(f) {
  const e = {};
  if (!f.complaint.trim()) e.complaint = REQUIRED;
  if (!f.bp.trim()) e.bp = REQUIRED;
  else if (!BP.test(f.bp.trim())) e.bp = INVALID;
  if (!f.pulse.trim()) e.pulse = REQUIRED;
  else if (!VITAL.test(f.pulse.trim())) e.pulse = INVALID;
  ['temp', 'resp', 'weight', 'height'].forEach((k) => {
    if (f[k].trim() && !VITAL.test(f[k].trim())) e[k] = INVALID;
  });
  return e;
}

function Field({ label, name, form, errors, onChange, placeholder, area, required }) {
  const Tag = area ? 'textarea' : 'input';
  const extra = area ? { rows: 2 } : { type: 'text' };
  return (
    <div className="field">
      <label htmlFor={`cf-${name}`}>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      <Tag
        id={`cf-${name}`}
        className={`input ${errors[name] ? 'error' : ''}`}
        placeholder={placeholder}
        value={form[name]}
        onChange={onChange(name)}
        {...extra}
      />
      {errors[name] && <div className="field-error">{errors[name]}</div>}
    </div>
  );
}

export default function AdminConsultationForm() {
  const navigate = useNavigate();
  const { email, id, appt } = useAppointment();
  const patient = findPatient(email);

  const [form, setForm] = useState(
    () =>
      getConsultation(email, id) || {
        ...EMPTY,
        idNo: patient?.studentId || patient?.idNumber || '',
        course: patient?.course || '',
      }
  );
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(false), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  if (!appt) {
    return (
      <div>
        <Link to="/admin/appointments" className="appt-back">← Back to Appointments</Link>
        <h1 className="admin-title">Appointment not found</h1>
      </div>
    );
  }

  const base = `/admin/appointments/${encodeURIComponent(email)}/${id}`;
  const onChange = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: '' }));
  };
  const common = { form, errors, onChange };

  function submit(thenPrint) {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    saveConsultation(email, id, { ...form, savedAt: new Date().toISOString() });
    if (thenPrint) navigate(`${base}/print`);
    else setToast(true);
  }

  return (
    <div className="cf">
      {toast && (
        <div className="appt-toast" role="status">
          <strong>Consultation form saved successfully.</strong>
        </div>
      )}

      <Link to={base} className="appt-back">← Back to Appointment Details</Link>
      <h1 className="admin-title">Medical Consultation Form</h1>
      <p className="admin-subtitle">Record the patient's physical examination results</p>

      {Object.keys(errors).some((k) => errors[k]) && (
        <div className="alert-error" role="alert">Please complete the required fields.</div>
      )}

      <div className="card cf-info">
        <div>
          <div className="appt-detail-label">Patient</div>
          <div className="appt-detail-value">{patientName(email)}</div>
        </div>
        <Field label="ID No." name="idNo" placeholder="e.g. 2024-00123" {...common} />
        <Field label="Course / Year" name="course" placeholder="e.g. BSIT - 3rd Year" {...common} />
        <Field label="Age / Sex" name="ageSex" placeholder="e.g. 21 / Male" {...common} />
        <div>
          <div className="appt-detail-label">Date</div>
          <div className="appt-detail-value">{appt.date}</div>
        </div>
      </div>

      <div className="cf-grid">
        <div className="card">
          <Field label="Chief Complaint" name="complaint" area required placeholder="Describe the patient's complaint..." {...common} />

          <h2 className="cf-title">Vital Signs</h2>
          <div className="cf-two">
            <Field label="Blood Pressure" name="bp" required placeholder="e.g. 120/80 mmHg" {...common} />
            <Field label="Temperature" name="temp" placeholder="e.g. 36.8 C" {...common} />
            <Field label="Pulse Rate" name="pulse" required placeholder="e.g. 80 bpm" {...common} />
            <Field label="Respiratory Rate" name="resp" placeholder="e.g. 18 cpm" {...common} />
            <Field label="Weight" name="weight" placeholder="e.g. 64 kg" {...common} />
            <Field label="Height" name="height" placeholder="e.g. 170 cm" {...common} />
          </div>
        </div>

        <div className="card">
          <h2 className="cf-title">Physical Examination</h2>
          <Field label="General Appearance" name="general" placeholder="Findings..." {...common} />
          <Field label="HEENT" name="heent" placeholder="Findings..." {...common} />
          <Field label="Chest / Lungs" name="chest" placeholder="Findings..." {...common} />
          <Field label="Heart" name="heart" placeholder="Findings..." {...common} />
          <Field label="Abdomen" name="abdomen" placeholder="Findings..." {...common} />
          <Field label="Skin / Extremities" name="skin" placeholder="Findings..." {...common} />
        </div>
      </div>

      <div className="card cf-bottom">
        <Field label="Diagnosis" name="diagnosis" area placeholder="Enter diagnosis" {...common} />
        <Field label="Treatment / Medication" name="treatment" area placeholder="Enter treatment" {...common} />
        <Field label="Remarks" name="remarks" area placeholder="Optional remarks" {...common} />
      </div>

      <div className="cf-actions">
        <button className="btn btn-outline" onClick={() => navigate(base)}>Cancel</button>
        <button className="btn btn-primary" onClick={() => submit(false)}>Save Consultation</button>
        <button className="btn btn-outline" onClick={() => submit(true)}>Print</button>
      </div>
    </div>
  );
}