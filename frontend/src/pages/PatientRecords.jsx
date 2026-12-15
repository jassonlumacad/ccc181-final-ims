import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import { getAppointments, getConsultation, currentEmail, toTime, LOCATION } from '../data/appointmentStore';
import { getDocuments } from '../data/documentsData';
import { useLanguage } from '../i18n/LanguageContext';
import { tStatus, tPurpose, tDate } from '../i18n/helpers';
import '../patient-records.css';

const BASE = '/patient/documents';
const show = (v) => v || '—';
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

// Completed visits, plus any visit that already has a saved consultation
function getRecords() {
  const email = currentEmail();
  return getAppointments()
    .map((appt) => ({ appt, c: getConsultation(email, appt.id) }))
    .filter(({ appt, c }) => c || appt.status.toLowerCase() === 'completed')
    .sort((a, b) => toTime(b.appt) - toTime(a.appt));
}

const findRecord = (id) => getRecords().find((r) => String(r.appt.id) === id);

function Info({ label, value }) {
  return (
    <div className="rec-info">
      <span>{label}</span>
      <strong>{show(value)}</strong>
    </div>
  );
}

function Box({ title, children }) {
  return (
    <section className="rec-card">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function BackTitle({ to, children }) {
  const { t } = useLanguage();
  return (
    <h1 className="rec-title">
      <Link to={to} aria-label={t('rec.back')}>‹</Link> {children}
    </h1>
  );
}

export default function PatientRecords() {
  const { t, lang } = useLanguage();
  const records = getRecords();
  // A certificate belongs to a visit when it was issued on the same day
  const certificates = getDocuments().filter((d) => /certificate/i.test(d.title));

  return (
    <div className="page rec-page">
      <h1 className="rec-title">{t('rec.title')}</h1>
      <p className="rec-sub">{t('rec.sub')}</p>

      <div className="rec-head">
        <h2>{t('rec.history')}</h2>
      </div>

      {records.length === 0 && (
        <div className="rec-card">{t('rec.none')}</div>
      )}

      {records.map(({ appt, c }) => (
        <article key={appt.id} className="rec-card rec-item">
          <div>
            <h3>{tPurpose(t, appt.purpose)} <span className={`badge badge-${appt.status.toLowerCase()}`}>{tStatus(t, appt.status)}</span></h3>
            <p className="rec-muted">{tDate(lang, appt.date)}</p>
            <p>{t('rec.diagnosisLine', { value: show(c?.diagnosis) })}</p>
          </div>
          <dl className="rec-files">
            <dt>{t('rec.consultationForm')}</dt>
            <dd>{c ? t('rec.available') : t('rec.notYet')}</dd>
            {certificates.some((d) => sameDay(d.issued, appt.date)) && (
              <>
                <dt>{t('rec.medCert')}</dt>
                <dd>{t('rec.available')}</dd>
              </>
            )}
          </dl>
          <Link className="rec-btn outline" to={`${BASE}/${appt.id}`}>{t('rec.viewDetails')}</Link>
        </article>
      ))}
    </div>
  );
}

export function RecordDetails() {
  const { t, lang } = useLanguage();
  const { id } = useParams();
  const record = findRecord(id);
  if (!record) return <Navigate to={BASE} replace />;
  const { appt, c } = record;

  return (
    <div className="page rec-page">
      <BackTitle to={BASE}>{t('rec.detailsTitle')}</BackTitle>

      <div className="rec-card rec-summary">
        <div>
          <h3>{tPurpose(t, appt.purpose)} <span className={`badge badge-${appt.status.toLowerCase()}`}>{tStatus(t, appt.status)}</span></h3>
          <p className="rec-muted">{tDate(lang, appt.date)} · {appt.ref}</p>
        </div>
        {c && <Link className="rec-btn" to={`${BASE}/${appt.id}/form`}>{t('rec.viewFull')}</Link>}
      </div>

      {!c ? (
        <div className="rec-card">{t('rec.notSaved')}</div>
      ) : (
        <div className="rec-grid">
          <div>
            <Box title={t('rec.boxComplaint')}>
              <Info label={t('rec.f.chiefComplaint')} value={c.complaint} />
              <Info label={t('rec.f.generalAppearance')} value={c.general} />
            </Box>
            <Box title={t('rec.boxDiagnosis')}>
              <Info label={t('rec.f.diagnosis')} value={c.diagnosis} />
              <Info label={t('rec.f.treatment')} value={c.treatment} />
            </Box>
          </div>
          <div>
            <Box title={t('rec.boxVitals')}>
              <div className="rec-two">
                <Info label={t('rec.f.height')} value={c.height} />
                <Info label={t('rec.f.temp')} value={c.temp} />
                <Info label={t('rec.f.weight')} value={c.weight} />
                <Info label={t('rec.f.pulse')} value={c.pulse} />
                <Info label={t('rec.f.bp')} value={c.bp} />
                <Info label={t('rec.f.resp')} value={c.resp} />
              </div>
            </Box>
            <Box title={t('rec.boxRemarks')}><p>{show(c.remarks)}</p></Box>
          </div>
        </div>
      )}
    </div>
  );
}

/* [section title key, [[field label key, saved field name], ...]] */
const SECTIONS = [
  ['rec.sec.patient', [['rec.f.idNo', 'idNo'], ['rec.f.course', 'course'], ['rec.f.ageSex', 'ageSex']]],
  ['rec.sec.complaint', [['rec.f.complaint', 'complaint']]],
  ['rec.sec.vitals', [['rec.f.bp', 'bp'], ['rec.f.temp', 'temp'], ['rec.f.pulse', 'pulse'],
    ['rec.f.resp', 'resp'], ['rec.f.weight', 'weight'], ['rec.f.height', 'height']]],
  ['rec.sec.physical', [['rec.f.general', 'general'], ['rec.f.heent', 'heent'], ['rec.f.chest', 'chest'],
    ['rec.f.heart', 'heart'], ['rec.f.abdomen', 'abdomen'], ['rec.f.skin', 'skin']]],
  ['rec.sec.diagnosis', [['rec.f.diagnosis', 'diagnosis']]],
  ['rec.sec.treatment', [['rec.f.treatment', 'treatment'], ['rec.f.remarks', 'remarks']]],
];

export function RecordForm() {
  const { t, lang } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const record = findRecord(id);
  if (!record?.c) return <Navigate to={BASE} replace />;
  const { appt, c } = record;
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const name = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ');

  // The browser's print window also has "Save as PDF"; the title becomes the file name
  function print() {
    const old = document.title;
    document.title = 'Consultation_Form';
    window.print();
    document.title = old;
  }

  return (
    <div className="page rec-page">
      <BackTitle to={`${BASE}/${appt.id}`}>{t('rec.consultationForm')}</BackTitle>

      <div className="rec-form">
        <div className="rec-viewer">
          <div className="rec-bar">Consultation_Form.pdf</div>
          <div className="rec-paper">
            <header>
              <img src={logo} alt="" />
              <div>
                <strong>{t('rec.paperUniv')}</strong>
                <span>{LOCATION}</span>
              </div>
            </header>
            <h2>{t('rec.paperTitle')}</h2>
            <p><b>{t('rec.paperName')}</b> {show(name)} &nbsp; <b>{t('rec.paperDate')}</b> {tDate(lang, appt.date)}</p>
            {SECTIONS.map(([titleKey, fields]) => (
              <section key={titleKey}>
                <h4>{t(titleKey)}</h4>
                <div className="rec-two">
                  {fields.map(([labelKey, key]) => (
                    <p key={key}><b>{t(labelKey)}:</b> {show(c[key])}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>

        <aside className="rec-card">
          <h3>{t('rec.consultationForm')}</h3>
          <p className="rec-muted">{tPurpose(t, appt.purpose)} · {tDate(lang, appt.date)}</p>
          <Info label={t('rec.file')} value="Consultation_Form.pdf" />
          <button className="rec-btn outline" onClick={print}>{t('rec.print')}</button>
          <button className="rec-btn" onClick={print}>{t('rec.download')}</button>
          <button className="rec-btn outline" onClick={() => navigate(BASE)}>{t('rec.backRecords')}</button>
        </aside>
      </div>
    </div>
  );
}