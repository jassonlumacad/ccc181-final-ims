import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import DentistPager from '../components/DentistPager';
import WalkInModal from '../components/WalkInModal';
import { formatDate, getAllAppointments, getConsultation } from '../data/appointmentStore';
import { accountByEmail, nameOf, typeOf, idOf, stampOf } from '../data/dentalData';
import { PURPOSES, VISIT_KEY } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tPurpose, tStatus, tDate } from '../i18n/helpers';
import '../nurse.css';

const PAGE_SIZE = 6;
// "Other" is free text, so it can't be a filter
const FILTER_PURPOSES = PURPOSES.filter((p) => p !== 'Other');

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
function StethoscopeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 2v2" />
      <path d="M5 2v2" />
      <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" />
      <path d="M8 15a6 6 0 0 0 12 0v-3" />
      <circle cx="20" cy="10" r="2" />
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

export default function PhysicianAppointments() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  const [, setRev] = useState(0); // bump to re-read the saved data
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [tab, setTab] = useState('consult');
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [purpose, setPurpose] = useState('all');
  const [page, setPage] = useState(1);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const q = search.trim().toLowerCase();
  const isReview = tab === 'review';

  const withAcc = getAllAppointments().map((a) => ({ a, acc: accountByEmail(a.email) }));

  // Saved by the nurse, not yet finalized by the physician
  const awaiting = withAcc.filter(({ a }) => {
    const c = getConsultation(a.email, a.id);
    return c && !c.finalized;
  });

  const source = isReview ? awaiting : withAcc;

  const rows = source.filter(({ a, acc }) => {
    const name = nameOf(acc, a.email).toLowerCase();
    if (q && !name.includes(q) && !String(idOf(acc)).toLowerCase().includes(q) && !String(a.ref).toLowerCase().includes(q)) return false;
    if (type !== 'all' && typeOf(acc) !== type) return false;
    if (purpose !== 'all' && !String(a.purpose).startsWith(purpose)) return false;
    return true;
  });

  // Upcoming first (soonest on top), then past visits (latest on top)
  const upcoming = rows.filter((r) => stampOf(r.a) >= startOfToday.getTime()).sort((x, y) => stampOf(x.a) - stampOf(y.a));
  const past = rows.filter((r) => stampOf(r.a) < startOfToday.getTime()).sort((x, y) => stampOf(y.a) - stampOf(x.a));
  const list = [...upcoming, ...past];

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * PAGE_SIZE;
  const shown = list.slice(start, start + PAGE_SIZE);

  const reset = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };
  const switchTab = (next) => {
    setTab(next);
    setPage(1);
  };

  const todayLabel = `${t('nu.today')} · ${tDate(lang, formatDate(new Date()))}`;
  const apptPath = (a) => `/physician/appointments/${encodeURIComponent(a.email)}/${a.id}`;

  return (
    <div className="dn-page">
      <div className="ck-head">
        <div>
          <h1 className="dn-title">{t('ph.apptTitle')}</h1>
          <p className="dn-sub">{t('dn.apptSub')}</p>
        </div>
        <button type="button" className="ck-btn solid ph-walkin" onClick={() => setShowWalkIn(true)}>
          <span aria-hidden="true">+</span> {t('ph.walkIn')}
        </button>
      </div>

      <div className="ph-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'consult'} className={`ph-tab ${tab === 'consult' ? 'active' : ''}`} onClick={() => switchTab('consult')}>
          <Icon name="calendarCheck" size={16} />
          {t('ph.tabConsult')}
        </button>
        <button type="button" role="tab" aria-selected={isReview} className={`ph-tab ${isReview ? 'active' : ''}`} onClick={() => switchTab('review')}>
          <StethoscopeIcon />
          {t('ph.tabReview')} ({awaiting.length})
        </button>
      </div>

      <div className="dn-filters">
        <div className="dn-search">
          <Icon name="user" size={15} />
          <input type="search" placeholder={t('dn.search')} value={search} onChange={reset(setSearch)} />
        </div>

        <div className="ck-filter">
          <BarsIcon />
          <select className="ck-filter-select" value={type} onChange={reset(setType)} aria-label={t('nu.patientType')}>
            <option value="all">{t('nu.patientType')}</option>
            {['student', 'employee', 'outsider'].map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
          </select>
          <ChevronIcon />
        </div>

        <div className="ck-filter">
          <ListIcon />
          <select className="ck-filter-select" value={purpose} onChange={reset(setPurpose)} aria-label={t('nu.allPurpose')}>
            <option value="all">{t('nu.allPurpose')}</option>
            {FILTER_PURPOSES.map((p) => <option key={p} value={p}>{t(`purpose.${p}`)}</option>)}
          </select>
          <ChevronIcon />
        </div>
      </div>

      <div className="dn-listhead">
        <strong>{todayLabel}</strong>
        <span>{t('dn.count', { n: list.length })}</span>
      </div>

      {list.length === 0 ? (
        <div className="dn-card"><p className="dn-empty">{isReview ? t('ph.noReview') : t('nu.noAppts')}</p></div>
      ) : isReview ? (
        /* Awaiting Physician Review: one card, click a patient to open the form */
        <section className="dn-card">
          <div className="dn-card-head">
            <h2><StethoscopeIcon /> {t('ph.reviewTitle')}</h2>
          </div>
          <p className="dn-sub" style={{ marginTop: 0 }}>{t('ph.reviewSub')}</p>
          <div className="dn-list">
            {shown.map(({ a, acc }) => (
              <button
                key={`${a.email}-${a.id}`}
                type="button"
                className="dn-row"
                onClick={() => navigate(`${apptPath(a)}/consultation`)}
              >
                <span className="dn-avatar"><Icon name="user" size={16} /></span>
                <span className="dn-row-name">
                  <strong>{nameOf(acc, a.email)}</strong>
                  <small>{tPurpose(t, a.purpose)} · {tDate(lang, a.date)} | {a.time}</small>
                </span>
                <span className="dn-chev">›</span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="dn-list">
          {shown.map(({ a, acc }) => (
            <button
              key={`${a.email}-${a.id}`}
              type="button"
              className="dn-row"
              onClick={() => navigate(apptPath(a))}
            >
              <span className="dn-avatar"><Icon name="user" size={16} /></span>
              <span className="dn-row-name">
                <strong>{nameOf(acc, a.email)}</strong>
                <small>
                  {t(`role.${typeOf(acc)}`)}
                  {a.walkIn && ` · ${t(VISIT_KEY[a.visitType] || 'ck.visit.walkin')}`}
                </small>
              </span>
              <span className="dn-row-when ck-iconcell"><Icon name="calendar" size={15} />{tDate(lang, a.date)} | {a.time}</span>
              <span className="dn-row-what ck-iconcell"><StethoscopeIcon />{tPurpose(t, a.purpose)}</span>
              <span className={`badge badge-${a.status.toLowerCase()}`}>{tStatus(t, a.status)}</span>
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
            setShowWalkIn(false);
            setRev((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}