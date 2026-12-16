import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import DentistPager from '../components/DentistPager';
import { getAllAppointments, getNewAppointmentKeys, apptKey } from '../data/appointmentStore';
import { accountByEmail, nameOf, typeOf, idOf, stampOf } from '../data/dentalData';
import { PURPOSES, VISIT_KEY } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tPurpose, tDate } from '../i18n/helpers';
import '../nurse.css';

const PAGE_SIZE = 6;
// "Other" is free text, so it can't be a filter
const FILTER_PURPOSES = PURPOSES.filter((p) => p !== 'Other');

/* Small inline icons for the filter bar */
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

export default function NurseAppointments() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [purpose, setPurpose] = useState('all');
  const [page, setPage] = useState(1);
  const [newOnly, setNewOnly] = useState(false);
  const newKeys = getNewAppointmentKeys();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const q = search.trim().toLowerCase();

  const rows = getAllAppointments()
    .map((a) => ({ a, acc: accountByEmail(a.email) }))
    .filter(({ a, acc }) => {
      const name = nameOf(acc, a.email).toLowerCase();
      if (q && !name.includes(q) && !String(idOf(acc)).toLowerCase().includes(q) && !String(a.ref).toLowerCase().includes(q)) return false;
      if (type !== 'all' && typeOf(acc) !== type) return false;
      if (purpose !== 'all' && !String(a.purpose).startsWith(purpose)) return false;
      if (newOnly && !newKeys.has(apptKey(a))) return false;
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

  return (
    <div className="dn-page">
      <div className="ck-head">
        <div>
          <h1 className="dn-title">{t('dn.detailsTitle')}</h1>
          <p className="dn-sub">{t('dn.apptSub')}</p>
        </div>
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
        <strong>{t('dn.allDates')}</strong>
        <span>{t('dn.count', { n: list.length })}</span>
      </div>

      {list.length === 0 ? (
        <div className="dn-card"><p className="dn-empty">{t('nu.noAppts')}</p></div>
      ) : (
        <div className="dn-list">
          {shown.map(({ a, acc }) => (
            <button
              key={`${a.email}-${a.id}`}
              type="button"
              className="dn-row dn-row-nostatus"
              onClick={() => navigate(`/nurse/appointments/${encodeURIComponent(a.email)}/${a.id}`)}
            >
              <span className="dn-avatar"><Icon name="user" size={16} /></span>
              <span className="dn-row-name">
                <strong>
                  {nameOf(acc, a.email)}
                  {newKeys.has(apptKey(a)) && <span className="nu-new">{t('nu.new')}</span>}
                </strong>
                <small>
                  {t(`role.${typeOf(acc)}`)}
                  {a.walkIn && ` · ${t(VISIT_KEY[a.visitType] || 'ck.visit.walkin')}`}
                </small>
              </span>
              <span className="dn-row-when ck-iconcell"><Icon name="calendar" size={15} />{tDate(lang, a.date)} | {a.time}</span>
              <span className="dn-row-what ck-iconcell"><StethoscopeIcon />{tPurpose(t, a.purpose)}</span>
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
    </div>
  );
}