import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { getAllAppointments, getConsultation } from '../data/appointmentStore';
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

export default function NurseAppointmentDetails() {
  const { t, lang } = useLanguage();
  const { email, id } = useParams();
  const navigate = useNavigate();

  const appt = findAppt(email, id);

  if (!appt) {
    return (
      <div className="dn-page">
        <Link to="/nurse/appointments" className="dn-back">‹ {t('dn.back')}</Link>
        <div className="dn-card"><p className="dn-empty">{t('dn.notFound')}</p></div>
      </div>
    );
  }

  const acc = accountByEmail(email);
  const status = appt.status.toLowerCase();
  // The nurse can record an examination unless the visit was cancelled or missed
  const canExam = !['cancelled', 'no-show', 'rejected'].includes(status);
  const consult = getConsultation(email, appt.id);
  const course = [courseOf(acc), yearOf(acc) && trOr(t, `opt.${yearOf(acc)}`, yearOf(acc))].filter(Boolean).join(' – ');

  return (
    <div className="dn-page">
      <Link to="/nurse/appointments" className="dn-back">‹ {t('dn.back')}</Link>
      <h1 className="dn-title">
        {t('dn.detailsTitle')} <span className={`badge badge-${status}`}>{tStatus(t, appt.status)}</span>
      </h1>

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
            {canExam ? (
              <>
                <div className="dn-actions">
                  <button
                    type="button"
                    className="dn-btn outline"
                    onClick={() => navigate(`/nurse/appointments/${encodeURIComponent(email)}/${appt.id}/consultation`)}
                  >
                    {consult ? t('nu.editForm') : t('nu.generateForm')}
                  </button>
                </div>
                {consult && (
                  <p className="dn-sub">
                    {t('nu.examRecorded')} · {t('nu.awaitingReview')}
                  </p>
                )}
              </>
            ) : (
              <p className="dn-empty">{t('dn.noActions')}</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}