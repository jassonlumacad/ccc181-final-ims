import { useNavigate, Link } from 'react-router-dom';
import { getAppointments, toTime } from '../data/appointmentStore';

function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}

// 1 -> "1st Year", 2 -> "2nd Year" ... (text like "3rd Year" is left as is)
function formatYear(y) {
  if (y === undefined || y === null || y === '') return '';
  const s = String(y).trim();
  if (!/^\d+$/.test(s)) return s;
  const n = Number(s);
  const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
  return `${n}${suffix} Year`;
}

export default function PatientDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const firstName = user?.firstName || user?.name?.split(' ')[0];

  // Initials for the avatar circle (e.g. "Jasson Dala" -> "JD")
  const lastName = user?.lastName || user?.name?.split(' ').slice(1).pop();
  const initials = ((firstName?.[0] || '') + (lastName?.[0] || '')).toUpperCase() || 'P';

  // Course and year level (shown only if the account has them)
  const course = user?.course || user?.program;
  const year = formatYear(user?.yearLevel || user?.year);
  const courseYear = [course, year].filter(Boolean).join(' · ');

  const all = getAppointments();
  const next = all
    .filter((a) => a.status === 'Confirmed' || a.status === 'Pending')
    .sort((a, b) => toTime(a) - toTime(b))[0];
  const recent = all
    .filter((a) => a !== next)
    .sort((a, b) => toTime(b) - toTime(a))
    .slice(0, 3);

  let month = '', day = '';
  if (next) {
    const parts = next.date.replace(',', '').split(' ');
    month = parts[0].toUpperCase();
    day = parts[1];
  }

  return (
    <div className="page page-wide">
      {/* Hero card: avatar, greeting, course/year and the main button */}
      <div className="hero">
        <Link to="/patient/profile" className="hero-avatar hero-avatar-link" aria-label="Open my profile" title="My profile">
  {initials}
</Link>
        <div className="hero-text">
          <h2 className="welcome">Welcome, {firstName}</h2>
          {courseYear && <p className="hero-meta">{courseYear}</p>}
          <p className="hero-sub">Your appointments at a glance</p>
        </div>
        <button className="btn btn-primary hero-btn" onClick={() => navigate('/patient/book')}>
          Book Appointment
        </button>
      </div>

      <div className="dash-grid">
        {/* Left column: Next Appointment */}
        <div className={`card next-card ${next?.status === 'Pending' ? 'is-pending' : ''}`}>
          <div className="card-row">
            <strong>Next Appointment</strong>
            {next && <StatusBadge status={next.status} />}
          </div>

          {next ? (
            <>
              <div className="next-body">
                <div className="date-box">
                  <span>{month}</span>
                  <strong>{day}</strong>
                </div>
                <div>
                  <div className="muted-small">Purpose</div>
                  <div className="bold">{next.purpose}</div>
                  <div className="muted-small">{next.time}</div>
                  <div className="muted-small">Ref: {next.ref}</div>
                </div>
              </div>
              <div className="btn-pair">
                <button className="btn btn-outline" onClick={() => navigate('/patient/history')}>View</button>
                <button className="btn btn-outline" onClick={() => navigate('/patient/history')}>Cancel</button>
              </div>
            </>
          ) : (
            <div className="empty">
              <div className="empty-icon">📅</div>
              <p className="muted-small">You have no upcoming appointments.</p>
              <button className="btn btn-outline" onClick={() => navigate('/patient/book')}>
                Book an Appointment
              </button>
            </div>
          )}
        </div>

        {/* Right column: Recent Appointments */}
        <div className="card">
          <div className="card-row">
            <strong>Recent Appointments</strong>
            <Link to="/patient/history" className="link">View all</Link>
          </div>

          {recent.length === 0 ? (
            <p className="muted-small">No recent appointments yet.</p>
          ) : (
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Purpose</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((a) => (
                  <tr key={a.id}>
                    <td>{a.purpose}</td>
                    <td>{a.date}</td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}