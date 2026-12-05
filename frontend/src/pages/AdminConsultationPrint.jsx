import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import { getConsultation, LOCATION } from '../data/appointmentStore';
import { patientName } from '../data/patientLookup';
import { useAppointment } from '../data/useAppointment';
import '../admin-appointments.css';

function Row({ label, value }) {
  return (
    <tr>
      <th>{label}</th>
      <td>{value || '—'}</td>
    </tr>
  );
}

export default function AdminConsultationPrint() {
  const navigate = useNavigate();
  const { email, id, appt } = useAppointment();
  const c = getConsultation(email, id);
  const base = `/admin/appointments/${encodeURIComponent(email)}/${id}`;

  if (!appt || !c) {
    return (
      <div>
        <Link to="/admin/appointments" className="appt-back">← Back to Appointments</Link>
        <h1 className="admin-title">Nothing to print yet</h1>
        <p className="admin-subtitle">Save the consultation form first, then open the print preview.</p>
        {appt && (
          <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => navigate(`${base}/consultation`)}>
            Go to Consultation Form
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="appt-noprint">
        <h1 className="admin-title">Consultation Form Print Preview</h1>
        <p className="admin-subtitle">Follows the infirmary-approved form</p>
      </div>

      <div className="appt-paper">
        <div className="appt-paper-head">
          <img src={logo} alt="" />
          <div>
            <strong>Infirmary Management System</strong>
            <span>{LOCATION}</span>
          </div>
        </div>
        <h2 className="appt-paper-title">Medical Consultation Form</h2>

        <div className="appt-paper-info">
          <span><b>Patient:</b> {patientName(email)}</span>
          <span><b>ID No.:</b> {c.idNo || '—'}</span>
          <span><b>Course / Year:</b> {c.course || '—'}</span>
          <span><b>Age / Sex:</b> {c.ageSex || '—'}</span>
          <span><b>Visit date:</b> {appt.date}</span>
        </div>

        <h3>Chief Complaint</h3>
        <p className="appt-paper-text">{c.complaint}</p>

        <h3>Vital Signs</h3>
        <table className="appt-paper-table">
          <tbody>
            <Row label="Blood Pressure" value={c.bp} />
            <Row label="Temperature" value={c.temp} />
            <Row label="Pulse Rate" value={c.pulse} />
            <Row label="Respiratory Rate" value={c.resp} />
            <Row label="Weight" value={c.weight} />
            <Row label="Height" value={c.height} />
          </tbody>
        </table>

        <h3>Physical Examination</h3>
        <table className="appt-paper-table">
          <tbody>
            <Row label="General Appearance" value={c.general} />
            <Row label="HEENT" value={c.heent} />
            <Row label="Chest / Lungs" value={c.chest} />
            <Row label="Heart" value={c.heart} />
            <Row label="Abdomen" value={c.abdomen} />
            <Row label="Skin / Extremities" value={c.skin} />
          </tbody>
        </table>

        <h3>Diagnosis</h3>
        <p className="appt-paper-text">{c.diagnosis || '—'}</p>
        <h3>Treatment / Medication</h3>
        <p className="appt-paper-text">{c.treatment || '—'}</p>
        <h3>Remarks</h3>
        <p className="appt-paper-text">{c.remarks || '—'}</p>
      </div>

      <div className="cf-actions appt-noprint" style={{ justifyContent: 'center' }}>
        <button className="btn btn-primary" onClick={() => window.print()}>Print</button>
        <button className="btn btn-outline" onClick={() => navigate(`${base}/consultation`)}>Back</button>
      </div>
    </div>
  );
}