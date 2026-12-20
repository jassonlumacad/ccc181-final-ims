import { useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import {
  LOCATION, formatDate, getAllAppointments, getAppointments, saveAppointments, nextRef,
} from '../data/appointmentStore';
import { DENTAL_SERVICES, nameOf, idOf, typeOf } from '../data/dentalData';
import { PURPOSES, VISIT_TYPES, getPatientAccounts } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tDate } from '../i18n/helpers';
import '../walkin.css';

const PATIENT_TYPES = ['student', 'employee', 'outsider'];
const phoneOk = (v) => /^\+?[\d\s-]{7,15}$/.test(String(v).trim());
const DEFAULT_PURPOSE = PURPOSES.includes('Medical Consultation') ? 'Medical Consultation' : '';
// The design has one locked visit type, "Walk-in (Emergency)"
const WALKIN_TYPE = VISIT_TYPES.find((v) => /walk/i.test(v)) || VISIT_TYPES[0] || 'Walk-in';

// "10:42 AM", built by hand so it is safe to parse in every browser
function clockTime(d) {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h >= 12 ? 'PM' : 'AM'}`;
}

// A new patient gets a basic profile with no password, so nobody can log in with it.
// It is saved with the other registered accounts so the rest of the clerk side can find it.
function createBasicProfile({ type, first, middle, last, contact }) {
  const mi = middle.trim() ? ` ${middle.trim().charAt(0).toUpperCase()}.` : '';
  const profile = {
    name: `${last.trim()}, ${first.trim()}${mi}`,
    firstName: first.trim(),
    middleName: middle.trim(),
    lastName: last.trim(),
    email: `walkin-${Date.now()}@walkin.local`,
    role: type,
    phone: contact.trim(),
    contactNumber: contact.trim(),
    walkInProfile: true,
  };
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  } catch {
    // broken data: start a fresh list
  }
  localStorage.setItem('registeredUsers', JSON.stringify([...list, profile]));
  return profile.email;
}

// Undo createBasicProfile when the visit could not be saved
function removeProfile(email) {
  try {
    const list = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    localStorage.setItem('registeredUsers', JSON.stringify(list.filter((u) => u.email !== email)));
  } catch {
    // nothing more we can do
  }
}

export default function WalkInModal({ onClose, onSaved }) {
  const { t, lang } = useLanguage();
  const [mode, setMode] = useState('existing'); // 'existing' | 'new'
  const [query, setQuery] = useState('');
  const [patient, setPatient] = useState(''); // email of the chosen existing patient
  const [np, setNp] = useState({ type: '', first: '', middle: '', last: '', contact: '' });
  const [form, setForm] = useState({ purpose: DEFAULT_PURPOSE, dental: '', reason: '' });
  const [errors, setErrors] = useState({}); // values are translation keys
  const [done, setDone] = useState(null); // set after saving: shows the confirmation
  const [failed, setFailed] = useState(null); // set when saving fails: shows the retry pop-up
  const [banner, setBanner] = useState(''); // red message at the top of the form (a translation key)

  const patients = getPatientAccounts();
  const chosen = patients.find((u) => u.email === patient);
  const q = query.trim().toLowerCase();
  const matches = q
    ? patients
        .filter((u) => nameOf(u).toLowerCase().includes(q) || String(idOf(u)).toLowerCase().includes(q))
        .slice(0, 5)
    : [];

  const clearError = (key) => {
    setErrors((x) => ({ ...x, [key]: '' }));
    setBanner('');
  };

  function switchMode(next) {
    setMode(next);
    setErrors({});
  }

  function onSearch(e) {
    setQuery(e.target.value);
    setPatient('');
    clearError('patient');
  }

  function pick(u) {
    setPatient(u.email);
    setQuery(`${nameOf(u)}${idOf(u) ? ` · ${idOf(u)}` : ''}`);
    clearError('patient');
  }

  const setNew = (key) => (e) => {
    const value = e.target.value;
    setNp((x) => ({ ...x, [key]: value }));
    clearError(key);
  };

  const setField = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value, ...(key === 'purpose' ? { dental: '' } : {}) }));
    clearError(key);
  };

  function submit(ev) {
    ev.preventDefault();

    const e = {};
    if (mode === 'existing') {
      if (!patient) e.patient = 'ck.errPatient';
    } else {
      if (!np.type) e.type = 'ck.errType';
      if (!np.first.trim()) e.first = 'ck.errFirst';
      if (!np.last.trim()) e.last = 'ck.errLast';
      if (np.contact.trim() && !phoneOk(np.contact)) e.contact = 'ck.errContactInvalid';
    }
    if (!form.purpose) e.purpose = 'book.errPurpose';
    if (form.purpose === 'Dental Service' && !form.dental) e.dental = 'ck.errDental';
    if (!form.reason.trim()) e.reason = 'ck.errReason';
    setErrors(e);
    if (Object.keys(e).length > 0) {
      // Only the contact number is wrong -> "check the highlighted fields"; anything missing -> "complete the required fields"
      setBanner(Object.keys(e).length === 1 && e.contact ? 'ck.bannerInvalid' : 'ck.bannerMissing');
      return;
    }
    setBanner('');

    let email = patient;

    // Date and time are the moment the clerk records the walk-in
    const now = new Date();
    const dental = form.purpose === 'Dental Service';
    const appt = {
      id: Date.now(),
      ref: nextRef(getAllAppointments()),
      purpose: dental ? `Dental Service - ${form.dental}` : form.purpose,
      service: dental ? form.dental : '',
      previousVisit: '',
      notes: form.reason.trim(),
      labFile: null,
      date: formatDate(now),
      time: clockTime(now),
      status: 'Confirmed', // the patient is already here
      location: LOCATION,
      walkIn: true,
      visitType: WALKIN_TYPE,
    };

    const name = mode === 'new' ? `${np.first.trim()} ${np.last.trim()}` : nameOf(chosen);
    try {
      if (mode === 'new') email = createBasicProfile(np);
      saveAppointments([appt, ...getAppointments(email)], email);
    } catch {
      if (mode === 'new' && email !== patient) removeProfile(email);
      setFailed({ appt, isNew: mode === 'new', name });
      return;
    }

    setDone({ appt, isNew: mode === 'new', name });
  }

  /* ---------- Save failed: "Unable to Record Walk-in" ---------- */
  if (failed) {
    const rows = [
      [t('ck.wiSumPatient'), failed.name],
      [t('ck.wiSumVisit'), t('ck.wiVisitLocked')],
      [t('ck.wiSumAt'), `${tDate(lang, failed.appt.date)} · ${failed.appt.time}`],
      [t('ck.wiSumStatus'), t('ck.statusNotSaved')],
      [t('ck.wiSumProfile'), failed.isNew ? t('ck.wiProfileNew') : t('ck.wiProfileExisting')],
    ];
    return (
      <Modal onClose={onClose}>
        <div className="wi-done">
          <span className="wi-done-icon wi-fail-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 6v8M12 18h.01" />
            </svg>
          </span>
          <h3>{t('ck.failTitle')}</h3>
          <p>{t('ck.failSub')}</p>
          <dl className="wi-sum">
            {rows.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <button type="button" className="ck-btn solid wi-wide" onClick={() => setFailed(null)}>
            {t('ck.tryAgain')}
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- Confirmation: "Walk-in Recorded!" ----------
  if (done) {
    const rows = [
      [t('ck.wiSumPatient'), done.name],
      [t('ck.wiSumVisit'), t('ck.wiVisitLocked')],
      [t('ck.wiSumAt'), `${tDate(lang, done.appt.date)} · ${done.appt.time}`],
      [t('ck.wiSumStatus'), t('status.confirmed')],
      [t('ck.wiSumProfile'), done.isNew ? t('ck.wiProfileNew') : t('ck.wiProfileExisting')],
    ];
    return (
      <Modal onClose={() => onSaved(done.appt)}>
        <div className="wi-done">
          <span className="wi-done-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5 9-10" />
            </svg>
          </span>
          <h3>{t('ck.wiDoneTitle')}</h3>
          <p>{t('ck.wiDoneSub')}</p>
          <dl className="wi-sum">
            {rows.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <button type="button" className="ck-btn solid wi-wide" onClick={() => onSaved(done.appt)}>
            {t('ck.wiBack')}
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- The form ---------- */
  return (
    <Modal onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-head">
          <h3>{t('ck.wiTitle')}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label={t('common.close')}>
            <Icon name="x" size={18} />
          </button>
        </div>
        <p className="modal-sub">{t('ck.wiSub')}</p>
        {banner && <div className="wi-banner" role="alert">{t(banner)}</div>}

        <div className="ck-form wi-form">
          <fieldset className="wi-profile">
            <legend>{t('ck.wiProfile')} <span className="ck-req">*</span></legend>
            <div className="wi-radios">
              <label>
                <input type="radio" name="wi-mode" checked={mode === 'existing'} onChange={() => switchMode('existing')} />
                {t('ck.wiExisting')}
              </label>
              <label>
                <input type="radio" name="wi-mode" checked={mode === 'new'} onChange={() => switchMode('new')} />
                {t('ck.wiNew')}
              </label>
            </div>
          </fieldset>

          {mode === 'existing' ? (
            <div className="ck-field">
              <label htmlFor="wi-search">{t('ck.wiPatient')} <span className="ck-req">*</span></label>
              <input
                id="wi-search"
                className={`ck-input ${errors.patient ? 'error' : ''}`}
                placeholder={t('ck.wiSearchPh')}
                value={query}
                onChange={onSearch}
                autoComplete="off"
              />
              {errors.patient && <div className="ck-err">{t(errors.patient)}</div>}

              {chosen && (
                <div className="wi-selected">
                  <Icon name="user" size={15} />
                  <span>
                    {nameOf(chosen)} · {t(`role.${typeOf(chosen)}`)} · {chosen.walkInProfile ? t('ck.wiNoAccount') : t('ck.wiLinked')}
                  </span>
                </div>
              )}
              {!chosen && q && (
                <ul className="wi-results">
                  {matches.length === 0 && (
                    <li className="wi-empty">
                      <strong>{t('ck.wiNoMatchTitle')}</strong>
                      <span>{t('ck.wiNoMatchHint')}</span>
                    </li>
                  )}
                  {matches.map((u) => (
                    <li key={u.email}>
                      <button type="button" onClick={() => pick(u)}>
                        <strong>{nameOf(u)}</strong>
                        <small>
                          {t(`role.${typeOf(u)}`)}{idOf(u) ? ` · ${idOf(u)}` : ''}
                        </small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {!chosen && !q && <p className="wi-hint">{t('ck.wiSearchHint')}</p>}
            </div>
          ) : (
            <>
              <div className="ck-field">
                <label htmlFor="wi-type">{t('ck.wiPatientType')} <span className="ck-req">*</span></label>
                <select id="wi-type" className={`ck-input ${errors.type ? 'error' : ''}`} value={np.type} onChange={setNew('type')}>
                  <option value="">{t('ck.wiPatientTypePh')}</option>
                  {PATIENT_TYPES.map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
                </select>
                {errors.type && <div className="ck-err">{t(errors.type)}</div>}
              </div>

              <div className="wi-grid2">
                <div className="ck-field">
                  <label htmlFor="wi-first">{t('ck.wiFirst')} <span className="ck-req">*</span></label>
                  <input id="wi-first" className={`ck-input ${errors.first ? 'error' : ''}`} placeholder={t('ck.wiFirstPh')} value={np.first} onChange={setNew('first')} />
                  {errors.first && <div className="ck-err">{t(errors.first)}</div>}
                </div>
                <div className="ck-field">
                  <label htmlFor="wi-last">{t('ck.wiLast')} <span className="ck-req">*</span></label>
                  <input id="wi-last" className={`ck-input ${errors.last ? 'error' : ''}`} placeholder={t('ck.wiLastPh')} value={np.last} onChange={setNew('last')} />
                  {errors.last && <div className="ck-err">{t(errors.last)}</div>}
                </div>
                <div className="ck-field">
                  <label htmlFor="wi-middle">{t('ck.wiMiddle')}</label>
                  <input id="wi-middle" className="ck-input" placeholder={t('ck.wiMiddlePh')} value={np.middle} onChange={setNew('middle')} />
                </div>
                <div className="ck-field">
                  <label htmlFor="wi-contact">{t('ck.wiContact')}</label>
                  <input id="wi-contact" className={`ck-input ${errors.contact ? 'error' : ''}`} placeholder={t('ck.wiContactPh')} value={np.contact} onChange={setNew('contact')} />
                  {errors.contact && <div className="ck-err">{t(errors.contact)}</div>}
                </div>
              </div>
              <p className="wi-hint">{t('ck.wiNewHint')}</p>
            </>
          )}

          <div className="ck-field">
            <label>{t('ck.wiVisitType')}</label>
            <div className="ck-lockwrap">
              <input className="ck-input locked" value={t('ck.wiVisitLocked')} readOnly tabIndex={-1} aria-readonly="true" />
              <span className="ck-lock-ic" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              </span>
            </div>
          </div>

          <div className="ck-field">
            <label htmlFor="wi-purpose">{t('ck.wiPurpose')} <span className="ck-req">*</span></label>
            <select id="wi-purpose" className={`ck-input ${errors.purpose ? 'error' : ''}`} value={form.purpose} onChange={setField('purpose')}>
              <option value="">{t('ck.wiPurposePh')}</option>
              {PURPOSES.map((p) => <option key={p} value={p}>{t(`purpose.${p}`)}</option>)}
            </select>
            {errors.purpose && <div className="ck-err">{t(errors.purpose)}</div>}
          </div>

          {form.purpose === 'Dental Service' && (
            <div className="ck-field">
              <label htmlFor="wi-dental">{t('ck.wiDental')} <span className="ck-req">*</span></label>
              <select id="wi-dental" className={`ck-input ${errors.dental ? 'error' : ''}`} value={form.dental} onChange={setField('dental')}>
                <option value="">{t('ck.wiDentalPh')}</option>
                {DENTAL_SERVICES.map((s) => <option key={s} value={s}>{t(`service.${s}`)}</option>)}
              </select>
              {errors.dental && <div className="ck-err">{t(errors.dental)}</div>}
            </div>
          )}

          <div className="ck-field">
            <label htmlFor="wi-reason">{t('ck.wiReason')} <span className="ck-req">*</span></label>
            <input
              id="wi-reason"
              className={`ck-input ${errors.reason ? 'error' : ''}`}
              placeholder={t('ck.wiReasonPh')}
              value={form.reason}
              onChange={setField('reason')}
            />
            {errors.reason && <div className="ck-err">{t(errors.reason)}</div>}
          </div>

          <p className="ck-note">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" />
            </svg>
            {t('ck.wiNote')}
          </p>
        </div>

        <div className="ck-modal-actions">
          <button type="button" className="ck-btn outline" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" className="ck-btn solid">{t('ck.wiSubmit')}</button>
        </div>
      </form>
    </Modal>
  );
}