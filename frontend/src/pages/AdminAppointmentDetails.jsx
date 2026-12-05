import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import { updateAppointment, parseDate, formatDate, ACTIVE_STATUSES } from '../data/appointmentStore';
import { patientName } from '../data/patientLookup';
import { useAppointment } from '../data/useAppointment';
import '../admin-appointments.css';

// "Nov 18, 2026" -> "Nov 18, 2026 (Tue)"
function withDay(d) {
  return `${formatDate(d)} (${d.toLocaleDateString('en-US', { weekday: 'short' })})`;
}

export default function AdminAppointmentDetails() {
  const navigate = useNavigate();
  const { email, appt } = useAppointment();
  const [, setRev] = useState(0);
  const [confirm, setConfirm] = useState(null); // 'Completed' or 'No-Show'
  const [note, setNote] = useState('');

  if (!appt) {
    return (
      <div>
        <Link to="/admin/appointments" className="appt-back">← Back to Appointments</Link>
        <h1 className="admin-title">Appointment not found</h1>
        <p className="admin-subtitle">It may have been removed. Go back and pick another one.</p>
      </div>
    );
  }

  const active = ACTIVE_STATUSES.includes(appt.status);
  const apptDate = parseDate(appt.date);
  // Appointments booked through the app use the booking time as their id
  const created = appt.id > 1e12 ? withDay(new Date(appt.id)) : '—';
  const base = `/admin/appointments/${encodeURIComponent(email)}/${appt.id}`;

  function applyStatus() {
    updateAppointment(email, appt.id, { status: confirm });
    navigate('/admin/appointments', {
      state: {
        toast: { title: `Appointment ${confirm}`, text: `Appointment status updated to ${confirm}.` },
      },
    });
  }

  function confirmAppointment() {
    updateAppointment(email, appt.id, { status: 'Confirmed' });
    setNote('Appointment confirmed.');
    setRev((n) => n + 1);
  }

  return (
    <div className="appt-detail">
      <Link to="/admin/appointments" className="appt-back">← Back to Appointments</Link>
      <h1 className="admin-title">Appointment Details</h1>
      <p className="admin-subtitle">Review this appointment before updating it</p>

      {note && <div className="alert-success" role="status">{note}</div>}

      <div className="card">
        <div className="appt-detail-grid">
          <div>
            <div className="appt-detail-label">Patient name</div>
            <div className="appt-detail-value">{patientName(email)}</div>
          </div>
          <div>
            <div className="appt-detail-label">Purpose</div>
            <div className="appt-detail-value">{appt.purpose}</div>
          </div>
          <div>
            <div className="appt-detail-label">Appointment date</div>
            <div className="appt-detail-value">{apptDate ? withDay(apptDate) : appt.date}</div>
          </div>
          <div>
            <div className="appt-detail-label">Created on</div>
            <div className="appt-detail-value">{created}</div>
          </div>
          <div>
            <div className="appt-detail-label">Appointment time</div>
            <div className="appt-detail-value">{appt.time}</div>
          </div>
          <div>
            <div className="appt-detail-label">Status</div>
            <div className="appt-detail-value">
              <span className={`badge badge-${String(appt.status).toLowerCase()}`}>{appt.status}</span>
            </div>
          </div>
          {appt.notes && (
            <div className="appt-detail-wide">
              <div className="appt-detail-label">Patient notes</div>
              <div className="appt-detail-value">{appt.notes}</div>
            </div>
          )}
        </div>

        <div className="appt-detail-actions">
          <button className="btn btn-primary" onClick={() => navigate(`${base}/consultation`)}>
            Generate Consultation Form
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 className="admin-card-title">Update Appointment Status</h2>
        <p className="admin-subtitle" style={{ margin: '2px 0 12px' }}>
          {active
            ? 'Mark the appointment as completed or no-show after the visit.'
            : `This appointment is already ${appt.status}.`}
        </p>
        <div className="appt-detail-actions">
          {appt.status === 'Pending' && (
            <button className="btn btn-outline" onClick={confirmAppointment}>Confirm Appointment</button>
          )}
          <button className="btn btn-primary" disabled={!active} onClick={() => setConfirm('Completed')}>
            Mark as Completed
          </button>
          <button className="btn btn-outline" disabled={!active} onClick={() => setConfirm('No-Show')}>
            Mark as No-Show
          </button>
        </div>
      </div>

      {confirm && (
        <Modal onClose={() => setConfirm(null)}>
          <h3 className="logout-title">Mark as {confirm}?</h3>
          <p className="logout-text">
            This appointment will be marked {confirm} and removed from the active appointment list.
            It will remain in the patient's records.
          </p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setConfirm(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={applyStatus}>Confirm {confirm}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}