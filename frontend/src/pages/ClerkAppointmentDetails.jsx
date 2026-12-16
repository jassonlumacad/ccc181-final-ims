import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import StaffConfirmModal from '../components/StaffConfirmModal';
import { getAllAppointments, updateAppointment } from '../data/appointmentStore';
import { accountByEmail, nameOf, typeOf, idOf, courseOf, yearOf } from '../data/dentalData';
import { VISIT_KEY } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tPurpose, tStatus, tDate, trOr } from '../i18n/helpers';

const findAppt = (email, id) =>
  getAllAppointments().find((a) => a.email === email && String(a.id) === String(id));

function fmtSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const CheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" />
  </svg>
);
const UserXIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0" /><path d="m17 8 5 5M22 8l-5 5" />
  </svg>
);

export default function ClerkAppointmentDetails() {
  const { t, lang } = useLanguage();
  const { email, id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [appt, setAppt] = useState(() => findAppt(email, id));
  const [modal, setModal] = useState(null); // 'done' | 'noshow'
  const [reason, setReason] = useState('');
  const [toast, setToast] = useState(location.state?.toast || ''); // a translation key

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!appt) {
    return (
      <div className="dn-page">
        <Link to="/clerk/appointments" className="dn-back">‹ {t('dn.back')}</Link>
        <div className="dn-card"><p className="dn-empty">{t('dn.notFound')}</p></div>
      </div>
    );
  }

  const acc = accountByEmail(email);
  const status = appt.status.toLowerCase();
  const canAct = status === 'pending' || status === 'confirmed';
  const course = [courseOf(acc), yearOf(acc) && trOr(t, `opt.${yearOf(acc)}`, yearOf(acc))].filter(Boolean).join(' – ');

  const summary = {
    name: nameOf(acc, email),
    line1: `${appt.ref} · ${tPurpose(t, appt.purpose)}`,
    line2: `${tDate(lang, appt.date)} · ${appt.time}`,
  };

  function finish(next, toastKey, extra = {}) {
    updateAppointment(email, appt.id, { status: next, ...extra });
    setAppt(findAppt(email, id));
    setModal(null);
    setReason('');
    setToast(toastKey);
  }

  return (
    <div className="dn-page">
      <Link to="/clerk/appointments" className="dn-back">‹ {t('dn.back')}</Link>
      <h1 className="dn-title">
        {t('dn.detailsTitle')} <span className={`badge badge-${status}`}>{tStatus(t, appt.status)}</span>
      </h1>

      {toast && <div className="dn-toast" role="status">✓ {t(toast)}</div>}

      <div className="dn-two">
        <div className="dn-col">
          <section className="dn-card dn-person">
            <span className="dn-avatar big"><Icon name="user" size={28} /></span>
            <div>
              <strong className="dn-person-name">{nameOf(acc, email)}</strong>
              <span>{[idOf(acc), t(`role.${typeOf(acc)}`)].filter(Boolean).join(' • ')}</span>
              {course && <span>{course}</span>}
            </div>
          </section>

          <section className="dn-card">
            <div className="dn-card-head"><h2><Icon name="calendar" size={16} /> {t('dn.apptInfo')}</h2></div>
            <dl className="dn-dl">
              <dt>{t('dn.dateTime')}</dt>
              <dd>{tDate(lang, appt.date)} · {appt.time}</dd>
              <dt>{t('dn.purpose')}</dt>
              <dd>{tPurpose(t, appt.purpose)}</dd>
              {appt.walkIn && (
                <>
                  <dt>{t('ck.visitType')}</dt>
                  <dd>{t(VISIT_KEY[appt.visitType] || 'ck.visit.walkin')}</dd>
                </>
              )}
              <dt>{t('dn.reason')}</dt>
              <dd>{appt.notes || '—'}</dd>
              {appt.noShowReason && (
                <>
                  <dt>{t('ck.noShowReason')}</dt>
                  <dd>{appt.noShowReason}</dd>
                </>
              )}
            </dl>
          </section>
        </div>

        <div className="dn-col">
          <section className="dn-card">
            <div className="dn-card-head">
              <h2><Icon name="file" size={16} /> {t('dn.labTitle')}</h2>
              {appt.labFile && <span className="dn-chip">{t('dn.uploaded')}</span>}
            </div>
            {appt.labFile ? (
              <div className="dn-file">
                <span className="dn-file-ic">{String(appt.labFile.name).split('.').pop().toUpperCase().slice(0, 4)}</span>
                <div>
                  <strong>{appt.labFile.name}</strong>
                  <small>{fmtSize(appt.labFile.size)}</small>
                </div>
                <button type="button" className="dn-btn outline small" disabled title={t('dn.fileNotStored')}>
                  {t('dn.viewFile')}
                </button>
              </div>
            ) : (
              <p className="dn-empty">{t('dn.noLab')}</p>
            )}
          </section>

          <section className="dn-card">
            <div className="dn-card-head"><h2>{t('dn.notes')}</h2></div>
            <p>{appt.notes || t('dn.noNotes')}</p>
          </section>

          <section className="dn-card">
            <div className="dn-card-head"><h2>{t('dn.actions')}</h2></div>
            {canAct ? (
              <div className="dn-actions">
                <button
                  type="button"
                  className="dn-btn outline"
                  onClick={() => navigate(`/clerk/appointments/${encodeURIComponent(email)}/${appt.id}/update`)}
                >
                  {t('dn.update')}
                </button>
                <button type="button" className="dn-btn outline" onClick={() => setModal('done')}>{t('dn.markDone')}</button>
                <button type="button" className="dn-btn outline" onClick={() => setModal('noshow')}>{t('dn.markNoShow')}</button>
              </div>
            ) : (
              <p className="dn-empty">{t('dn.noActions')}</p>
            )}
          </section>
        </div>
      </div>

      {modal === 'done' && (
        <StaffConfirmModal
          tone="green"
          icon={<CheckIcon />}
          title={t('ck.doneTitle')}
          text={t('ck.doneText')}
          summary={summary}
          note={t('ck.doneNote')}
          confirmLabel={t('ck.doneConfirm')}
          onConfirm={() => finish('Completed', 'dn.markedDone')}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'noshow' && (
        <StaffConfirmModal
          tone="red"
          icon={<UserXIcon />}
          title={t('ck.nsTitle')}
          text={t('ck.nsText')}
          summary={summary}
          note={t('ck.nsNote')}
          confirmLabel={t('ck.nsConfirm')}
          onConfirm={() => finish('No-Show', 'dn.markedNoShow', reason.trim() ? { noShowReason: reason.trim() } : {})}
          onClose={() => { setModal(null); setReason(''); }}
        >
          <div className="ck-reason">
            <label htmlFor="ck-reason">{t('ck.nsReason')} <small>{t('common.optional')}</small></label>
            <textarea
              id="ck-reason"
              className="ck-input"
              rows={3}
              placeholder={t('ck.nsPh')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </StaffConfirmModal>
      )}
    </div>
  );
}