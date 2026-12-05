import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAppointments, saveAppointments, toTime, LOCATION } from '../data/appointmentStore';

const TABS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled', 'No-Show'];
const PAGE_SIZE = 6;

// Only these two can be cancelled (same as your Figma cards)
const canCancel = (a) => ['pending', 'confirmed'].includes(a.status.toLowerCase());

// Note shown at the bottom of the View modal, per status
const NOTES = {
  pending: 'Waiting for confirmation from the infirmary.',
  confirmed: 'Your appointment is confirmed. Please arrive 10 minutes early.',
  completed: 'This visit has been completed. Related documents appear under Medical Documents.',
  cancelled: 'This appointment was cancelled.',
  'no-show': 'You did not attend this appointment. Book a new appointment if you still need a visit.',
};

/* Desktop-only styles live here. Phone + tablet keep the card layout. */
const styles = (
  <style>{`
    /* Phone + tablet: card list, stacked modal buttons */
    .hist-table-card, .hist-footer, .hist-sub { display: none; }
    .hist-actions { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
    .hist-actions .hist-block { margin-top: 0; }

    /* Laptop / desktop (1024px and up) */
    @media (min-width: 1024px) {
      .patient-main .page.hist-page {
        max-width: none; margin: 0; padding: 24px 16px; position: relative;
      }
      .hist-page h2 { font-size: 24px; margin: 0 0 2px; color: #17483a; }
      .hist-sub { display: block; font-size: 13px; color: #6b7c74; margin: 0 0 16px; }
      .hist-page .search { max-width: 280px; }
      .hist-page .tabs { gap: 18px; margin: 14px 0 16px; }
      .hist-page .tab { font-size: 12px; }

      /* Cards become a table */
      .hist-cards { display: none; }
      .hist-table-card {
        display: block; background: #fff; border: 1px solid #cfdad4;
        border-radius: 12px; overflow: hidden;
      }
      .hist-table { width: 100%; border-collapse: collapse; font-size: 12px; }
      .hist-table th {
        text-align: left; font-weight: 500; font-size: 11px; color: #6b7c74;
        background: #f5f7f6; padding: 12px 16px;
      }
      .hist-table td { padding: 12px 16px; border-top: 1px solid #e5ece8; color: #1b2a24; }
      .hist-table .btn { width: auto; padding: 4px 16px; font-size: 12px; }

      .hist-footer {
        display: flex; justify-content: space-between; align-items: center;
        margin-top: 12px; font-size: 11px; color: #6b7c74;
      }
      .hist-pager { display: flex; gap: 10px; align-items: center; }
      .hist-pager button {
        background: none; border: 0; padding: 0; font-size: 11px; color: #6b7c74; cursor: pointer;
      }
      .hist-pager button:disabled { color: #b5c0ba; cursor: default; }
      .hist-pager button.cur { color: #17483a; font-weight: 700; }

      /* Green message goes to the top right, like the Figma */
      .hist-toast { position: absolute; top: 24px; right: 16px; margin: 0; }

      /* Empty states become a white card with buttons side by side */
      .hist-empty { background: #fff; border: 1px solid #cfdad4; border-radius: 12px; padding: 40px 16px; }
      .hist-empty .hist-block { width: auto; margin: 12px 4px 0; padding: 8px 20px; font-size: 13px; }

      /* Pop-ups: left-aligned text, small buttons on the right */
      .hist-overlay .hist-modal { max-width: 460px; padding: 20px 22px; }
      .hist-center { text-align: left; }
      .hist-actions { flex-direction: row; justify-content: flex-end; margin-top: 16px; }
      .hist-actions .hist-block { width: auto; padding: 8px 18px; font-size: 13px; }
      .hist-overlay .hist-actions .hist-danger {
        background: var(--green-700); color: #fff; border-color: var(--green-700);
      }
    }
  `}</style>
);

function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}

// Dark background + white box. Click outside or press Esc to close.
function Overlay({ onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="hist-overlay" onClick={onClose}>
      <div className="hist-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function DetailsModal({ appt, onClose, onCancel, onBook }) {
  const status = appt.status.toLowerCase();
  const rows = [
    ['Reference no.', appt.ref],
    ['Purpose', appt.purpose],
    ['Date', appt.date],
    ['Time', appt.time],
    ['Location', appt.location || LOCATION],
  ];

  return (
    <Overlay onClose={onClose}>
      <div className="hist-modal-head">
        <h3>Appointment Details</h3>
        <button className="hist-x" onClick={onClose} aria-label="Close">×</button>
      </div>

      <StatusBadge status={appt.status} />

      <div className="hist-rows">
        {rows.map(([label, value]) => (
          <div key={label} className="hist-row">
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <p className="muted-small">{NOTES[status]}</p>

      <div className="hist-actions">
        {/* Pending + Confirmed: Close (outline) and Cancel Appointment */}
        {canCancel(appt) && (
          <>
            <button className="btn btn-outline hist-block" onClick={onClose}>Close</button>
            <button className="btn btn-outline hist-danger hist-block" onClick={onCancel}>
              Cancel Appointment
            </button>
          </>
        )}

        {/* No-Show: Close (outline) and Book Appointment */}
        {status === 'no-show' && (
          <>
            <button className="btn btn-outline hist-block" onClick={onClose}>Close</button>
            <button className="btn btn-primary hist-block" onClick={onBook}>Book Appointment</button>
          </>
        )}

        {/* Completed + Cancelled: just a solid Close button */}
        {(status === 'completed' || status === 'cancelled') && (
          <button className="btn btn-primary hist-block" onClick={onClose}>Close</button>
        )}
      </div>
    </Overlay>
  );
}

function CancelModal({ appt, onKeep, onConfirm }) {
  return (
    <Overlay onClose={onKeep}>
      <h3 className="hist-center">Cancel Appointment?</h3>
      <p className="muted-small hist-center">This action cannot be undone.</p>

      <div className="hist-summary">
        <strong>{appt.ref} | {appt.purpose}</strong>
        <span>{appt.date} at {appt.time}</span>
        <span>Status: {appt.status}</span>
      </div>

      <div className="hist-actions">
        <button className="btn btn-outline hist-block" onClick={onKeep}>Keep Appointment</button>
        <button className="btn btn-primary hist-block" onClick={onConfirm}>Yes, Cancel</button>
      </div>
    </Overlay>
  );
}

export default function PatientHistory() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState(() => getAppointments());
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1); // desktop table page
  const [selected, setSelected] = useState(null); // appointment shown in View modal
  const [toCancel, setToCancel] = useState(null); // appointment in Cancel confirmation
  const [toast, setToast] = useState('');

  // Hide the green message after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const inTab = appointments.filter(
    (a) => tab === 'All' || a.status.toLowerCase() === tab.toLowerCase()
  );
  const q = search.trim().toLowerCase();
  const list = inTab
    .filter((a) => !q || [a.purpose, a.date, a.ref].some((f) => String(f).toLowerCase().includes(q)))
    .sort((a, b) => toTime(b) - toTime(a));

  // Desktop table paging
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const curPage = Math.min(page, pages);
  const startIdx = (curPage - 1) * PAGE_SIZE;
  const pageRows = list.slice(startIdx, startIdx + PAGE_SIZE);

  function confirmCancel() {
    const updated = appointments.map((a) =>
      a.id === toCancel.id ? { ...a, status: 'Cancelled' } : a
    );
    setAppointments(updated);
    saveAppointments(updated); // saved, so the dashboard updates too
    setToast('Appointment cancelled successfully.');
    setSelected(null);
    setToCancel(null);
  }

  function clearSearch() {
    setSearch('');
    setTab('All');
    setPage(1);
  }

  // Screen: no appointments at all
  if (appointments.length === 0) {
    return (
      <>
        {styles}
        <div className="page hist-page">
          <h2>Appointment History</h2>
          <p className="hist-sub">View, track and cancel your appointments</p>
          <div className="empty hist-empty">
            <div className="empty-icon">🔍</div>
            <strong>No appointments yet</strong>
            <p className="muted-small">
              You haven't booked any appointments yet. Your appointment history will appear here once
              you book your first appointment.
            </p>
            <button className="btn btn-primary hist-block" onClick={() => navigate('/patient/book')}>
              Book Appointment Now
            </button>
            <button className="btn btn-outline hist-block" onClick={() => navigate('/patient/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {styles}
      <div className="page hist-page">
        <h2>Appointment History</h2>
        <p className="hist-sub">View, track and cancel your appointments</p>

        <input
          className="search"
          type="search"
          placeholder="Search purpose or date"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t}
              className={tab === t ? 'tab active' : 'tab'}
              onClick={() => {
                setTab(t);
                setPage(1);
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {toast && <div className="hist-toast" role="status">✓ {toast}</div>}

        {list.length === 0 ? (
          // Screen: search or tab has no match
          <div className="empty hist-empty">
            <div className="empty-icon">🔍</div>
            <strong>No appointments found</strong>
            <p className="muted-small">
              No appointments match your search. Try checking your spelling or using a different keyword.
            </p>
            <button className="btn btn-primary hist-block" onClick={clearSearch}>Clear Search</button>
          </div>
        ) : (
          <>
            {/* Phone + tablet: cards */}
            <div className="hist-cards">
              {list.map((a) => (
                <div key={a.id} className="card">
                  <div className="card-row">
                    <span className="muted-small">{a.ref}</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <strong>{a.purpose}</strong>
                  <div className="muted-small">{a.date} | {a.time}</div>

                  <div className="btn-pair">
                    <button className="btn btn-outline" onClick={() => setSelected(a)}>View</button>
                    {canCancel(a) && (
                      <button className="btn btn-outline" onClick={() => setToCancel(a)}>Cancel</button>
                    )}
                  </div>
                </div>
              ))}

              {tab !== 'All' && (
                <p className="muted-small">Showing {list.length} of {inTab.length}</p>
              )}
            </div>

            {/* Desktop: table */}
            <div className="hist-table-card">
              <table className="hist-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Purpose</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((a) => (
                    <tr key={a.id}>
                      <td>{a.ref}</td>
                      <td>{a.purpose}</td>
                      <td>{a.date}</td>
                      <td>{a.time}</td>
                      <td><StatusBadge status={a.status} /></td>
                      <td>
                        <button className="btn btn-outline" onClick={() => setSelected(a)}>View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="hist-footer">
              <span>
                Showing {startIdx + 1} to {startIdx + pageRows.length} of {list.length}
              </span>
              {pages > 1 && (
                <div className="hist-pager">
                  <button disabled={curPage === 1} onClick={() => setPage(curPage - 1)}>Prev</button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      className={n === curPage ? 'cur' : ''}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  ))}
                  <button disabled={curPage === pages} onClick={() => setPage(curPage + 1)}>Next</button>
                </div>
              )}
            </div>
          </>
        )}

        {selected && (
          <DetailsModal
            appt={selected}
            onClose={() => setSelected(null)}
            onCancel={() => setToCancel(selected)}
            onBook={() => navigate('/patient/book')}
          />
        )}

        {toCancel && (
          <CancelModal appt={toCancel} onKeep={() => setToCancel(null)} onConfirm={confirmCancel} />
        )}
      </div>
    </>
  );
}