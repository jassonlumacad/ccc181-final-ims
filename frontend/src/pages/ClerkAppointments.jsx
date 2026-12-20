import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import DentistPager from '../components/DentistPager';
import WalkInModal from '../components/WalkInModal';
import { formatDate, fromISODate, getAllAppointments, getNewAppointmentKeys, apptKey } from '../data/appointmentStore';
import { accountByEmail, nameOf, typeOf, idOf, stampOf } from '../data/dentalData';
import { PURPOSES } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tPurpose, tDate } from '../i18n/helpers';

const PAGE_SIZE = 6;
// "Other" is free text, so it can't be a filter
const FILTER_PURPOSES = PURPOSES.filter((p) => p !== 'Other');

// Status badge: label key + colour class (the classes already exist in index.css)
const STATUS_KEY = {
  Pending: 'status.pending',
  Confirmed: 'status.confirmed',
  Completed: 'status.completed',
  Cancelled: 'status.cancelled',
};
const STATUS_CLASS = {
  Pending: 'badge-pending',
  Confirmed: 'badge-confirmed',
  Completed: 'badge-completed',
  Cancelled: 'badge-cancelled',
  'No-Show': 'badge-cancelled',
};

/* Small inline icons for the filter bar (so we don't depend on names missing from your Icon component) */
function BarsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 20V11" />
      <path d="M12 20V5" />
      <path d="M18 20v-6" />
    </svg>
  );
}
function ListIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 6h12" />
      <path d="M8 12h12" />
      <path d="M8 18h12" />
      <path d="M4 6h.01" />
      <path d="M4 12h.01" />
      <path d="M4 18h.01" />
    </svg>
  );
}
function ChevronIcon() {
  return (
    <svg className="ck-filter-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function ClerkAppointments() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [purpose, setPurpose] = useState('all');
  const [date, setDate] = useState(''); // yyyy-mm-dd
  const [page, setPage] = useState(1);
  const [newOnly, setNewOnly] = useState(false);
  const [showWalkIn, setShowWalkIn] = useState(Boolean(location.state?.walkIn));
  const dateRef = useRef(null);
  const newKeys = getNewAppointmentKeys('clerk');

  // The dashboard's "Register Walk-in Patient" opens this page with the pop-up already open.
  // Clear that flag so a refresh does not open it again.
  useEffect(() => {
    if (location.state?.walkIn) navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  const todayStr = formatDate(new Date());

  const q = search.trim().toLowerCase();
  const dateStr = date ? fromISODate(date) : '';

  const rows = getAllAppointments()
    .map((a) => ({ a, acc: accountByEmail(a.email) }))
    .filter(({ a, acc }) => {
      const name = nameOf(acc, a.email).toLowerCase();
      if (q && !name.includes(q) && !String(idOf(acc)).toLowerCase().includes(q) && !String(a.ref).toLowerCase().includes(q)) return false;
      if (type !== 'all' && typeOf(acc) !== type) return false;
      if (purpose !== 'all' && !String(a.purpose).startsWith(purpose)) return false;
      if (dateStr && a.date !== dateStr) return false;
      if (newOnly && !newKeys.has(apptKey(a))) return false;
      return true;
    });

  // New bookings first, then newest date/time on top and oldest at the bottom
  const list = [...rows].sort((x, y) => {
    const xNew = newKeys.has(apptKey(x.a)) ? 1 : 0;
    const yNew = newKeys.has(apptKey(y.a)) ? 1 : 0;
    if (xNew !== yNew) return yNew - xNew;
    return stampOf(y.a) - stampOf(x.a);
  });

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * PAGE_SIZE;
  const shown = list.slice(start, start + PAGE_SIZE);

  const reset = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  // The "Select Date" button opens the browser's date picker (the real input is hidden)
  function openPicker() {
    const el = dateRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch {
        /* fall through to the older way below */
      }
    }
    el.focus();
    el.click();
  }

  function clearDate() {
    setDate('');
    setPage(1);
  }

  const heading = !dateStr
    ? t('dn.allDates')
    : dateStr === todayStr
    ? `${t('ck.today')} · ${tDate(lang, dateStr)}`
    : tDate(lang, dateStr);

  return (
    <div className="dn-page">
      <div className="ck-head">
        <div>
          <h1 className="dn-title">{t('ck.apptTitle')}</h1>
          <p className="dn-sub">{t('dn.apptSub')}</p>
        </div>
        <button type="button" className="ck-primary" onClick={() => setShowWalkIn(true)}>
          <span aria-hidden="true">+</span> {t('ck.walkInBtn')}
        </button>
      </div>

      <div className="dn-filters">
        {(newKeys.size > 0 || newOnly) && (
          <button
            type="button"
            className={`ph-tab ${newOnly ? 'active' : ''}`}
            aria-pressed={newOnly}
            onClick={() => {
              setNewOnly((v) => !v);
              setPage(1);
            }}
          >
            {t('nu.new')} ({newKeys.size})
          </button>
        )}
        <div className="dn-search">
          <Icon name="user" size={15} />
          <input type="search" placeholder={t('dn.search')} value={search} onChange={reset(setSearch)} />
        </div>

        <div className="ck-filter">
          <BarsIcon />
          <select className="ck-filter-select" value={type} onChange={reset(setType)} aria-label={t('dn.allTypes')}>
            <option value="all">{t('dn.allTypes')}</option>
            {['student', 'employee', 'outsider'].map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
          </select>
          <ChevronIcon />
        </div>

        <div className="ck-filter">
          <ListIcon />
          <select className="ck-filter-select" value={purpose} onChange={reset(setPurpose)} aria-label={t('dn.allPurposes')}>
            <option value="all">{t('dn.allPurposes')}</option>
            {FILTER_PURPOSES.map((p) => <option key={p} value={p}>{t(`purpose.${p}`)}</option>)}
          </select>
          <ChevronIcon />
        </div>

        <div className="ck-datefilter">
          <button type="button" className={`ck-filter ck-datebtn ${date ? 'has-value' : ''}`} onClick={openPicker}>
            <Icon name="calendar" size={15} />
            <span>{date ? tDate(lang, dateStr) : t('dn.selectDate')}</span>
          </button>
          {date && (
            <button type="button" className="ck-dateclear" onClick={clearDate} aria-label={t('common.close')}>
              ×
            </button>
          )}
          <input
            ref={dateRef}
            className="ck-datehidden"
            type="date"
            value={date}
            onChange={reset(setDate)}
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="dn-listhead">
        <strong>{heading}</strong>
        <span>{t('dn.count', { n: list.length })}</span>
      </div>

      {list.length === 0 ? (
        <div className="dn-card"><p className="dn-empty">{t('ck.noAppts')}</p></div>
      ) : (
        <div className="dn-list">
          {shown.map(({ a, acc }) => (
            <button
              key={`${a.email}-${a.id}`}
              type="button"
              className="dn-row ck-row ck-row-b"
              onClick={() => navigate(`/clerk/appointments/${encodeURIComponent(a.email)}/${a.id}`)}
            >
              <span className="dn-avatar"><Icon name="user" size={16} /></span>
              <span className="dn-row-name">
                <strong>
                  {nameOf(acc, a.email)}
                  {newKeys.has(apptKey(a)) && <span className="nu-new">{t('nu.new')}</span>}
                </strong>
                <small>{t(`role.${typeOf(acc)}`)}</small>
              </span>
              <span className="dn-row-when ck-iconcell">
                <Icon name="calendar" size={15} />
                {tDate(lang, a.date)} | {a.time}
              </span>
              <span className="dn-row-what ck-iconcell">
                <Icon name="stethoscope" size={15} />
                <span className="ck-what">
                  {tPurpose(t, a.purpose)}
                  <small>{a.walkIn ? t('ck.visit.walkin') : t('ck.wiBooked')}</small>
                </span>
              </span>
              <span className="dn-row-status">
                <span className={`badge ${STATUS_CLASS[a.status] || 'badge-completed'}`}>
                  {STATUS_KEY[a.status] ? t(STATUS_KEY[a.status]) : a.status}
                </span>
              </span>
              <span className="dn-chev">›</span>
            </button>
          ))}
        </div>
      )}

      {list.length > 0 && (
        <div className="dn-foot">
          <span>{t('dn.showing', { from: start + 1, to: start + shown.length, total: list.length })}</span>
          <DentistPager page={cur} pages={pages} onPage={setPage} />
        </div>
      )}

      {showWalkIn && (
        <WalkInModal
          onClose={() => setShowWalkIn(false)}
          onSaved={() => {
            // The pop-up already showed "Walk-in Recorded!". Close it and show the list from the top.
            setShowWalkIn(false);
            setPage(1);
          }}
        />
      )}
    </div>
  );
}