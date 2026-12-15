import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAppointments, saveAppointments, toTime, LOCATION } from '../data/appointmentStore';
import { useLanguage } from '../i18n/LanguageContext';
import { tStatus, tPurpose, tDate } from '../i18n/helpers';

/* Tab values stay in English because they are compared with the saved status.
   The text on the tab is translated. */
const TABS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled', 'No-Show'];
const PAGE_SIZE = 6;

// Only these two can be cancelled (same as your Figma cards)
const canCancel = (a) => ['pending', 'confirmed'].includes(a.status.toLowerCase());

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
  const { t } = useLanguage();
  // The CSS class keeps the English status, so the colours do not change
  return <span className={`badge badge-${status.toLowerCase()}`}>{tStatus(t, status)}</span>;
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
  const { t, lang } = useLanguage();
  const status = appt.status.toLowerCase();
  const rows = [
    [t('hist.ref'), appt.ref],
    [t('hist.purpose'), tPurpose(t, appt.purpose)],
    [t('hist.date'), tDate(lang, appt.date)],
    [t('hist.time'), appt.time],
    [t('hist.location'), appt.location || LOCATION],
  ];

  return (
    <Overlay onClose={onClose}>
      <div className="hist-modal-head">
        <h3>{t('hist.details')}</h3>
        <button className="hist-x" onClick={onClose} aria-label={t('common.close')}>×</button>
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

      <p className="muted-small">{t(`hist.note.${status}`)}</p>

      <div className="hist-actions">
        {/* Pending + Confirmed: Close (outline) and Cancel Appointment */}
        {canCancel(appt) && (
          <>
            <button className="btn btn-outline hist-block" onClick={onClose}>{t('common.close')}</button>
            <button className="btn btn-outline hist-danger hist-block" onClick={onCancel}>
              {t('hist.cancelAppt')}
            </button>
          </>
        )}

        {/* No-Show: Close (outline) and Book Appointment */}
        {status === 'no-show' && (
          <>
            <button className="btn btn-outline hist-block" onClick={onClose}>{t('common.close')}</button>
            <button className="btn btn-primary hist-block" onClick={onBook}>{t('hist.bookAppt')}</button>
          </>
        )}

        {/* Completed + Cancelled: just a solid Close button */}
        {(status === 'completed' || status === 'cancelled') && (
          <button className="btn btn-primary hist-block" onClick={onClose}>{t('common.close')}</button>
        )}
      </div>
    </Overlay>
  );
}

function CancelModal({ appt, onKeep, onConfirm }) {
  const { t, lang } = useLanguage();
  return (
    <Overlay onClose={onKeep}>
      <h3 className="hist-center">{t('hist.cancelTitle')}</h3>
      <p className="muted-small hist-center">{t('hist.cancelWarn')}</p>

      <div className="hist-summary">
        <strong>{appt.ref} | {tPurpose(t, appt.purpose)}</strong>
        <span>{tDate(lang, appt.date)} · {appt.time}</span>
        <span>{t('hist.statusLine', { status: tStatus(t, appt.status) })}</span>
      </div>

      <div className="hist-actions">
        <button className="btn btn-outline hist-block" onClick={onKeep}>{t('hist.keep')}</button>
        <button className="btn btn-primary hist-block" onClick={onConfirm}>{t('hist.yesCancel')}</button>
      </div>
    </Overlay>
  );
}

export default function PatientHistory() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState(() => getAppointments());
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1); // desktop table page
  const [selected, setSelected] = useState(null); // appointment shown in View modal
  const [toCancel, setToCancel] = useState(null); // appointment in Cancel confirmation
  const [toast, setToast] = useState(''); // a translation key

  // Hide the green message after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const inTab = appointments.filter(
    (a) => tab === 'All' || a.status.toLowerCase() === tab.toLowerCase()
  );
  const q = search.trim().toLowerCase();
  const list = inTab
    .filter((a) => !q || [a.purpose, tPurpose(t, a.purpose), a.date, tDate(lang, a.date), a.ref]
      .some((f) => String(f).toLowerCase().includes(q)))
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
    setToast('hist.toastCancelled');
    setSelected(null);
    setToCancel(null);
  }

  function clearSearch() {
    setSearch('');
    setTab('All');
    setPage(1);
  }

  const tabLabel = (name) => (name === 'All' ? t('hist.tabAll') : tStatus(t, name));

  // Screen: no appointments at all
  if (appointments.length === 0) {
    return (
      <>
        {styles}
        <div className="page hist-page">
          <h2>{t('hist.title')}</h2>
          <p className="hist-sub">{t('hist.sub')}</p>
          <div className="empty hist-empty">
            <div className="empty-icon">🔍</div>
            <strong>{t('hist.emptyTitle')}</strong>
            <p className="muted-small">{t('hist.emptyText')}</p>
            <button className="btn btn-primary hist-block" onClick={() => navigate('/patient/book')}>
              {t('hist.bookNow')}
            </button>
            <button className="btn btn-outline hist-block" onClick={() => navigate('/patient/dashboard')}>
              {t('hist.backDash')}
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
        <h2>{t('hist.title')}</h2>
        <p className="hist-sub">{t('hist.sub')}</p>

        <input
          className="search"
          type="search"
          placeholder={t('hist.search')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <div className="tabs">
          {TABS.map((name) => (
            <button
              key={name}
              className={tab === name ? 'tab active' : 'tab'}
              onClick={() => {
                setTab(name);
                setPage(1);
              }}
            >
              {tabLabel(name)}
            </button>
          ))}
        </div>

        {toast && <div className="hist-toast" role="status">✓ {t(toast)}</div>}

        {list.length === 0 ? (
          // Screen: search or tab has no match
          <div className="empty hist-empty">
            <div className="empty-icon">🔍</div>
            <strong>{t('hist.noneTitle')}</strong>
            <p className="muted-small">{t('hist.noneText')}</p>
            <button className="btn btn-primary hist-block" onClick={clearSearch}>{t('hist.clearSearch')}</button>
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
                  <strong>{tPurpose(t, a.purpose)}</strong>
                  <div className="muted-small">{tDate(lang, a.date)} | {a.time}</div>

                  <div className="btn-pair">
                    <button className="btn btn-outline" onClick={() => setSelected(a)}>{t('hist.view')}</button>
                    {canCancel(a) && (
                      <button className="btn btn-outline" onClick={() => setToCancel(a)}>{t('hist.cancel')}</button>
                    )}
                  </div>
                </div>
              ))}

              {tab !== 'All' && (
                <p className="muted-small">{t('hist.showingCards', { n: list.length, total: inTab.length })}</p>
              )}
            </div>

            {/* Desktop: table */}
            <div className="hist-table-card">
              <table className="hist-table">
                <thead>
                  <tr>
                    <th>{t('hist.colRef')}</th>
                    <th>{t('hist.colPurpose')}</th>
                    <th>{t('hist.colDate')}</th>
                    <th>{t('hist.colTime')}</th>
                    <th>{t('hist.colStatus')}</th>
                    <th>{t('hist.colActions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((a) => (
                    <tr key={a.id}>
                      <td>{a.ref}</td>
                      <td>{tPurpose(t, a.purpose)}</td>
                      <td>{tDate(lang, a.date)}</td>
                      <td>{a.time}</td>
                      <td><StatusBadge status={a.status} /></td>
                      <td>
                        <button className="btn btn-outline" onClick={() => setSelected(a)}>{t('hist.view')}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="hist-footer">
              <span>
                {t('hist.showingRange', { from: startIdx + 1, to: startIdx + pageRows.length, total: list.length })}
              </span>
              {pages > 1 && (
                <div className="hist-pager">
                  <button disabled={curPage === 1} onClick={() => setPage(curPage - 1)}>{t('hist.prev')}</button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      className={n === curPage ? 'cur' : ''}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  ))}
                  <button disabled={curPage === pages} onClick={() => setPage(curPage + 1)}>{t('hist.next')}</button>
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