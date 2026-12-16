import { useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import {
  LOCATION, formatDate, getAllAppointments, getAppointments, saveAppointments, nextRef,
} from '../data/appointmentStore';
import { DENTAL_SERVICES, nameOf, idOf } from '../data/dentalData';
import { PURPOSES, VISIT_TYPES, VISIT_KEY, getPatientAccounts } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';

// "10:42 AM", built by hand so it is safe to parse in every browser
function clockTime(d) {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h >= 12 ? 'PM' : 'AM'}`;
}

export default function WalkInModal({ onClose, onSaved }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({ patient: '', visitType: '', purpose: '', dental: '', reason: '' });
  const [errors, setErrors] = useState({}); // values are translation keys

  const patients = getPatientAccounts().sort((a, b) => nameOf(a).localeCompare(nameOf(b)));

  const set = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value, ...(key === 'purpose' ? { dental: '' } : {}) }));
    setErrors((x) => ({ ...x, [key]: '' }));
  };

  function submit(ev) {
    ev.preventDefault();

    const e = {};
    if (!form.patient) e.patient = 'ck.errPatient';
    if (!form.visitType) e.visitType = 'ck.errVisit';
    if (!form.purpose) e.purpose = 'book.errPurpose';
    if (form.purpose === 'Dental Service' && !form.dental) e.dental = 'ck.errDental';
    if (!form.reason.trim()) e.reason = 'ck.errReason';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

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
      visitType: form.visitType,
    };

    saveAppointments([appt, ...getAppointments(form.patient)], form.patient);
    onSaved(appt);
  }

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

        <div className="ck-form">
          <div className="ck-field">
            <label htmlFor="wi-patient">{t('ck.wiPatient')} <span className="ck-req">*</span></label>
            <select id="wi-patient" className={`ck-input ${errors.patient ? 'error' : ''}`} value={form.patient} onChange={set('patient')}>
              <option value="">{t('ck.wiPatientPh')}</option>
              {patients.map((u) => (
                <option key={u.email} value={u.email}>
                  {nameOf(u)}{idOf(u) ? ` (${idOf(u)})` : ''}
                </option>
              ))}
            </select>
            {errors.patient && <div className="ck-err">{t(errors.patient)}</div>}
          </div>

          <div className="ck-field">
            <label htmlFor="wi-visit">{t('ck.wiVisitType')} <span className="ck-req">*</span></label>
            <select id="wi-visit" className={`ck-input ${errors.visitType ? 'error' : ''}`} value={form.visitType} onChange={set('visitType')}>
              <option value="">{t('ck.wiVisitPh')}</option>
              {VISIT_TYPES.map((v) => <option key={v} value={v}>{t(VISIT_KEY[v])}</option>)}
            </select>
            {errors.visitType && <div className="ck-err">{t(errors.visitType)}</div>}
          </div>

          <div className="ck-field">
            <label htmlFor="wi-purpose">{t('ck.wiPurpose')} <span className="ck-req">*</span></label>
            <select id="wi-purpose" className={`ck-input ${errors.purpose ? 'error' : ''}`} value={form.purpose} onChange={set('purpose')}>
              <option value="">{t('ck.wiPurposePh')}</option>
              {PURPOSES.map((p) => <option key={p} value={p}>{t(`purpose.${p}`)}</option>)}
            </select>
            {errors.purpose && <div className="ck-err">{t(errors.purpose)}</div>}
          </div>

          {form.purpose === 'Dental Service' && (
            <div className="ck-field">
              <label htmlFor="wi-dental">{t('ck.wiDental')} <span className="ck-req">*</span></label>
              <select id="wi-dental" className={`ck-input ${errors.dental ? 'error' : ''}`} value={form.dental} onChange={set('dental')}>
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
              onChange={set('reason')}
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