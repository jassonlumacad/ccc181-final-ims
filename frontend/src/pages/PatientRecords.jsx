import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import { getAppointments, getConsultation, currentEmail, toTime, LOCATION } from '../data/appointmentStore';
import { getDocuments } from '../data/documentsData';
import '../patient-records.css';

const BASE = '/patient/documents';
const show = (v) => v || '—';
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

// Completed visits, plus any visit that already has a saved consultation
function getRecords() {
  const email = currentEmail();
  return getAppointments()
    .map((appt) => ({ appt, c: getConsultation(email, appt.id) }))
    .filter(({ appt, c }) => c || appt.status.toLowerCase() === 'completed')
    .sort((a, b) => toTime(b.appt) - toTime(a.appt));
}

const findRecord = (id) => getRecords().find((r) => String(r.appt.id) === id);

function Info({ label, value }) {
  return (
    <div className="rec-info">
      <span>{label}</span>
      <strong>{show(value)}</strong>
    </div>
  );
}

function Box({ title, children }) {
  return (
    <section className="rec-card">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function BackTitle({ to, children }) {
  return (
    <h1 className="rec-title">
      <Link to={to} aria-label="Back">‹</Link> {children}
    </h1>
  );
}

export default function PatientRecords() {
  const records = getRecords();
  // A certificate belongs to a visit when it was issued on the same day
  const certificates = getDocuments().filter((d) => /certificate/i.test(d.title));

  return (
    <div className="page rec-page">
      <h1 className="rec-title">Medical Records</h1>
      <p className="rec-sub">View your previous consultations and related medical documents.</p>

      <div className="rec-head">
        <h2>Consultation History</h2>
        <Link to={`${BASE}/issued`}>View issued documents</Link>
      </div>

      {records.length === 0 && (
        <div className="rec-card">No consultations yet. Your records appear here after a visit.</div>
      )}

      {records.map(({ appt, c }) => (
        <article key={appt.id} className="rec-card rec-item">
          <div>
            <h3>{appt.purpose} <span className={`badge badge-${appt.status.toLowerCase()}`}>{appt.status}</span></h3>
            <p className="rec-muted">{appt.date}</p>
            <p>Diagnosis: {show(c?.diagnosis)}</p>
          </div>
          <dl className="rec-files">
            <dt>Consultation Form</dt>
            <dd>{c ? 'Available' : 'Not yet'}</dd>
            {certificates.some((d) => sameDay(d.issued, appt.date)) && (
              <>
                <dt>Medical Certificate</dt>
                <dd><Link to={`${BASE}/issued`}>Available</Link></dd>
              </>
            )}
          </dl>
          <Link className="rec-btn outline" to={`${BASE}/${appt.id}`}>View Details ›</Link>
        </article>
      ))}
    </div>
  );
}

export function RecordDetails() {
  const { id } = useParams();
  const record = findRecord(id);
  if (!record) return <Navigate to={BASE} replace />;
  const { appt, c } = record;

  return (
    <div className="page rec-page">
      <BackTitle to={BASE}>Consultation Details</BackTitle>

      <div className="rec-card rec-summary">
        <div>
          <h3>{appt.purpose} <span className={`badge badge-${appt.status.toLowerCase()}`}>{appt.status}</span></h3>
          <p className="rec-muted">{appt.date} · {appt.ref}</p>
        </div>
        {c && <Link className="rec-btn" to={`${BASE}/${appt.id}/form`}>View Full Consultation Form</Link>}
      </div>

      {!c ? (
        <div className="rec-card">The infirmary has not saved the consultation form for this visit yet.</div>
      ) : (
        <div className="rec-grid">
          <div>
            <Box title="Chief Complaint & General Appearance">
              <Info label="Chief Complaint" value={c.complaint} />
              <Info label="General Appearance" value={c.general} />
            </Box>
            <Box title="Diagnosis & Treatment">
              <Info label="Diagnosis" value={c.diagnosis} />
              <Info label="Treatment" value={c.treatment} />
            </Box>
          </div>
          <div>
            <Box title="Vital Signs">
              <div className="rec-two">
                <Info label="Height" value={c.height} />
                <Info label="Temperature" value={c.temp} />
                <Info label="Weight" value={c.weight} />
                <Info label="Pulse Rate" value={c.pulse} />
                <Info label="Blood Pressure" value={c.bp} />
                <Info label="Respiratory Rate" value={c.resp} />
              </div>
            </Box>
            <Box title="Remarks"><p>{show(c.remarks)}</p></Box>
          </div>
        </div>
      )}
    </div>
  );
}

const SECTIONS = [
  ['Patient Information', [['ID No.', 'idNo'], ['Course / Year', 'course'], ['Age / Sex', 'ageSex']]],
  ['Chief Complaint', [['Complaint', 'complaint']]],
  ['Vital Signs', [['Blood Pressure', 'bp'], ['Temperature', 'temp'], ['Pulse Rate', 'pulse'],
    ['Respiratory Rate', 'resp'], ['Weight', 'weight'], ['Height', 'height']]],
  ['Physical Examination', [['General', 'general'], ['HEENT', 'heent'], ['Chest / Lungs', 'chest'],
    ['Heart', 'heart'], ['Abdomen', 'abdomen'], ['Skin / Extremities', 'skin']]],
  ['Diagnosis', [['Diagnosis', 'diagnosis']]],
  ['Treatment and Management', [['Treatment', 'treatment'], ['Remarks', 'remarks']]],
];

export function RecordForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const record = findRecord(id);
  if (!record?.c) return <Navigate to={BASE} replace />;
  const { appt, c } = record;
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const name = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ');

  // The browser's print window also has "Save as PDF"; the title becomes the file name
  function print() {
    const old = document.title;
    document.title = 'Consultation_Form';
    window.print();
    document.title = old;
  }

  return (
    <div className="page rec-page">
      <BackTitle to={`${BASE}/${appt.id}`}>Consultation Form</BackTitle>

      <div className="rec-form">
        <div className="rec-viewer">
          <div className="rec-bar">Consultation_Form.pdf</div>
          <div className="rec-paper">
            <header>
              <img src={logo} alt="" />
              <div>
                <strong>MINDANAO STATE UNIVERSITY</strong>
                <span>{LOCATION}</span>
              </div>
            </header>
            <h2>MEDICAL CONSULTATION FORM</h2>
            <p><b>Name:</b> {show(name)} &nbsp; <b>Date of examination:</b> {appt.date}</p>
            {SECTIONS.map(([title, fields]) => (
              <section key={title}>
                <h4>{title}</h4>
                <div className="rec-two">
                  {fields.map(([label, key]) => (
                    <p key={key}><b>{label}:</b> {show(c[key])}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>

        <aside className="rec-card">
          <h3>Consultation Form</h3>
          <p className="rec-muted">{appt.purpose} · {appt.date}</p>
          <Info label="File" value="Consultation_Form.pdf" />
          <button className="rec-btn outline" onClick={print}>Print</button>
          <button className="rec-btn" onClick={print}>Download</button>
          <button className="rec-btn outline" onClick={() => navigate(BASE)}>Back to Records</button>
        </aside>
      </div>
    </div>
  );
}