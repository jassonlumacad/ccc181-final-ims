import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import DentistPager from '../components/DentistPager';
import { nameOf, typeOf, idOf, courseOf, yearOf, stampOf } from '../data/dentalData';
import { getPatientAccounts, scopedAppointments } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tDate, trOr } from '../i18n/helpers';

const PAGE_SIZE = 6;
const DAY = 86400000;

export default function StaffPatients({ base, titleKey, dentalOnly = false }) {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [last, setLast] = useState('any');
  const [page, setPage] = useState(1);

  // Last visit = the patient's latest completed appointment
  const lastVisit = {};
  scopedAppointments(dentalOnly)
    .filter((a) => a.status === 'Completed')
    .forEach((a) => {
      const key = String(a.email).toLowerCase();
      if (!lastVisit[key] || stampOf(a) > stampOf(lastVisit[key])) lastVisit[key] = a;
    });

  const patients = getPatientAccounts().map((u) => ({ u, visit: lastVisit[u.email.toLowerCase()] || null }));

  const q = search.trim().toLowerCase();
  const now = Date.now();
  const list = patients
    .filter(({ u, visit }) => {
      if (q && !nameOf(u).toLowerCase().includes(q) && !String(idOf(u)).toLowerCase().includes(q)) return false;
      if (type !== 'all' && typeOf(u) !== type) return false;
      if (last !== 'any') {
        if (!visit) return false;
        if (now - stampOf(visit) > Number(last) * DAY) return false;
      }
      return true;
    })
    .sort((x, y) => (y.visit ? stampOf(y.visit) : 0) - (x.visit ? stampOf(x.visit) : 0) || nameOf(x.u).localeCompare(nameOf(y.u)));

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * PAGE_SIZE;
  const shown = list.slice(start, start + PAGE_SIZE);

  const reset = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const open = (email) => navigate(`${base}/patients/${encodeURIComponent(email)}`);

  // Column header that also covers year / grade level
  const courseHeader = lang === 'tl' ? 'Kurso / Departamento / Antas' : 'Course / Department / Year Level';

  return (
    <div className="dn-page">
      <h1 className="dn-title">{t(titleKey)}</h1>
      <p className="dn-sub">{t('dn.recSub')}</p>

      <div className="dn-filters">
        <div className="dn-search">
          <Icon name="user" size={15} />
          <input type="search" placeholder={t('dn.searchPatient')} value={search} onChange={reset(setSearch)} />
        </div>
        <select className="dn-select" value={type} onChange={reset(setType)} aria-label={t('dn.allTypes')}>
          <option value="all">{t('dn.allTypes')}</option>
          {['student', 'employee', 'outsider'].map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
        </select>
        <select className="dn-select" value={last} onChange={reset(setLast)} aria-label={t('dn.lastAny')}>
          <option value="any">{t('dn.lastAny')}</option>
          <option value="7">{t('dn.last7')}</option>
          <option value="30">{t('dn.last30')}</option>
          <option value="90">{t('dn.last90')}</option>
        </select>
      </div>

      <div className="dn-card dn-tablewrap">
        {list.length === 0 ? (
          <p className="dn-empty">{t('dn.noPatients')}</p>
        ) : (
          <table className="dn-table">
            <thead>
              <tr>
                <th>{t('dn.colId')}</th>
                <th>{t('dn.colName')}</th>
                <th>{t('dn.colType')}</th>
                <th>{courseHeader}</th>
                <th>{t('dn.colLast')}</th>
                <th aria-hidden="true" />
              </tr>
            </thead>
            <tbody>
              {shown.map(({ u, visit }) => {
                const year = yearOf(u);
                const course = [courseOf(u), year && trOr(t, `opt.${year}`, year)].filter(Boolean).join(' - ');
                return (
                  <tr
                    key={u.email}
                    tabIndex={0}
                    onClick={() => open(u.email)}
                    onKeyDown={(e) => e.key === 'Enter' && open(u.email)}
                  >
                    <td>{idOf(u) || '—'}</td>
                    <td><strong>{nameOf(u)}</strong></td>
                    <td>{t(`role.${typeOf(u)}`)}</td>
                    <td>{course || '—'}</td>
                    <td>{visit ? tDate(lang, visit.date) : '—'}</td>
                    <td className="dn-chev">›</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {list.length > 0 && (
        <div className="dn-foot">
          <span>{t('dn.showingPatients', { from: start + 1, to: start + shown.length, total: list.length })}</span>
          <DentistPager page={cur} pages={pages} onPage={setPage} />
        </div>
      )}
    </div>
  );
}