import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllAppointments, formatDate, timeToMinutes } from '../data/appointmentStore';
import { users } from '../data/mockData';
import { medicineAlerts, MEDICINE_STATS, DOCUMENTS_ISSUED_THIS_MONTH } from '../data/adminData';

function readRegistered() {
  try {
    return JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  } catch {
    return [];
  }
}

// "Last, First M." -> "First M. Last"
function prettyName(name, fallback) {
  if (!name) return fallback;
  if (name.includes(',')) {
    const [last, rest] = name.split(/,(.+)/);
    return `${rest.trim()} ${last.trim()}`;
  }
  return name;
}

function EmptyCalendar() {
  return (
    <svg width="150" height="130" viewBox="0 0 150 130" aria-hidden="true">
      <ellipse cx="75" cy="118" rx="42" ry="7" fill="#dcefe6" />
      <circle cx="72" cy="60" r="48" fill="#eef5f1" />
      <rect x="38" y="36" width="64" height="62" rx="8" fill="#fff" stroke="#cfe5db" />
      <rect x="38" y="36" width="64" height="16" rx="8" fill="#1f6b4f" />
      <rect x="38" y="44" width="64" height="8" fill="#1f6b4f" />
      <rect x="52" y="28" width="5" height="14" rx="2.5" fill="#17483a" />
      <rect x="83" y="28" width="5" height="14" rx="2.5" fill="#17483a" />
      <circle cx="98" cy="92" r="16" fill="#fff" stroke="#1f6b4f" strokeWidth="3" />
      <path
        d="M90 92 l6 6 l11 -12"
        fill="none"
        stroke="#1f6b4f"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  // Work everything out once, when the page opens
  const { todays, pending, totalPatients, nameByEmail } = useMemo(() => {
    const everyone = [...users, ...readRegistered()].filter((u) => u.email);

    // email -> patient name
    const names = {};
    everyone.forEach((u) => {
      names[u.email.toLowerCase()] = u.name;
    });

    const patients = everyone.filter((u) => String(u.role).toLowerCase() !== 'admin');

    const today = formatDate(new Date());
    const list = getAllAppointments()
      .filter((a) => a.date === today && a.status !== 'Cancelled')
      .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

    return {
      todays: list,
      pending: list.filter((a) => a.status === 'Pending').length,
      totalPatients: new Set(patients.map((u) => u.email.toLowerCase())).size,
      nameByEmail: names,
    };
  }, []);

  const stats = [
    { label: "Today's Appointments", value: todays.length, note: `${pending} pending` },
    { label: 'Total Patients', value: totalPatients.toLocaleString(), note: 'registered' },
    { label: 'Medicines in Stock', value: MEDICINE_STATS.inStock, note: `${MEDICINE_STATS.lowStock} low stock` },
    { label: 'Documents Issued', value: DOCUMENTS_ISSUED_THIS_MONTH, note: 'this month' },
  ];

  const actions = [
    { label: 'Manage Appointments', to: '/admin/appointments' },
    { label: 'Add Patient Record', to: '/admin/patients' },
    { label: 'Issue Medicine', to: '/admin/medicines' },
    { label: 'Issue Document', to: '/admin/documents' },
  ];

  return (
    <div>
      <h1 className="admin-title">Admin Dashboard</h1>
      <p className="admin-subtitle">Overview of today's infirmary activity</p>

      <div className="stat-row">
        {stats.map((s) => (
          <div className="card admin-stat" key={s.label}>
            <span className="admin-stat-label">{s.label}</span>
            <div className="admin-stat-line">
              <span className="admin-stat-num">{s.value}</span>
              <span className="admin-stat-note">{s.note}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-grid">
        <div className="card">
          <h2 className="admin-card-title">Today's Appointments</h2>

          {todays.length === 0 ? (
            <div className="admin-empty">
              <EmptyCalendar />
              <h3>No appointments today</h3>
              <p>There are no appointments scheduled for today. New patient bookings for today will appear here.</p>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="recent-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Patient</th>
                    <th>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {todays.map((a) => (
                    <tr key={`${a.email}-${a.id}`}>
                      <td>{a.time}</td>
                      <td>{prettyName(nameByEmail[a.email.toLowerCase()], a.email)}</td>
                      <td>{a.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="admin-card-title">Medicine Inventory Alerts</h2>
          <ul className="alert-list">
            {medicineAlerts.map((m) => (
              <li className="alert-item" key={m.id}>
                <span>{m.name}</span>
                <span className={`alert-note ${m.level}`}>{m.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <h2 className="admin-card-title">Quick Actions</h2>
        <div className="quick-actions">
          {actions.map((a) => (
            <button key={a.label} className="btn btn-outline" onClick={() => navigate(a.to)}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}