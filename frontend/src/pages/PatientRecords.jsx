import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import { getAppointments, getConsultation, currentEmail, toTime, LOCATION } from '../data/appointmentStore';
import { getDocuments } from '../data/documentsData';
import { printConsultation } from '../data/consultationPdf';
import { useLanguage } from '../i18n/LanguageContext';
import { tStatus, tPurpose, tDate } from '../i18n/helpers';
import '../patient-records.css';

const BASE = '/patient/documents';
const show = (v) => (v && String(v).trim() ? v : '—');
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

const CATEGORIES = {
  primary: 'Primary Care',
  respiratory: 'Respiratory',
  gastro: 'Gastrointestinal',
  musculo: 'Musculoskeletal',
  skin: 'Skin',
  infectious: 'Infectious Disease',
  injury: 'Injury / Trauma',
  mental: 'Mental Health',
  dental: 'Dental',
  other: 'Other',
};

// Completed visits, plus any visit that already has a saved consultation
function getRecords() {
  const email = currentEmail();
  return getAppointments()
    .map((appt) => ({ appt, c: getConsultation(email, appt.id) }))
    .filter(({ appt, c }) => c || appt.status.toLowerCase() === 'completed')
    .sort((a, b) => toTime(b.appt) - toTime(a.appt));
}

const findRecord = (id) => getRecords().find((r) => String(r.appt.id) === id);

/* ---------- small icons for the details page ---------- */
const ICONS = {
  file: (<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h6" /></>),
  activity: (<path d="M22 12h-4l-3 9L9 3l-3 9H2" />),
  stethoscope: (<><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>),
  dumbbell: (<><path d="M6 8v8" /><path d="M3 10v4" /><path d="M18 8v8" /><path d="M21 10v4" /><path d="M6 12h12" /></>),
  tag: (<><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" /><circle cx="8" cy="8" r="1.5" /></>),
  pill: (<><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  printer: (<><path d="M6 9V3h12v6" /><rect x="6" y="14" width="12" height="7" /><path d="M6 17H4a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2" /></>),
  download: (<><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M4 21h16" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18" /><path d="M8 3v4" /><path d="M16 3v4" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
};

function RIcon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

function Info({ label, value }) {
  return (
    <div className="rec-info">
      <span>{label}</span>
      <strong>{show(value)}</strong>
    </div>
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

/* ---------- pieces used by the details page ---------- */
function RdCard({ icon, title, children, className = '' }) {
  return (
    <section className={`rd-card ${className}`}>
      <h3 className="rd-card-title">
        {icon && <RIcon name={icon} />}
        {title}
      </h3>
      {children}
    </section>
  );
}

// Small label on top, bold value under it
function Stack({ label, value }) {
  return (
    <div className="rd-stack">
      <span>{label}</span>
      <strong>{show(value)}</strong>
    </div>
  );
}

// Label on the left, bold value on the right
function Line({ label, value }) {
  return (
    <div className="rd-line">
      <span>{label}</span>
      <strong>{show(value)}</strong>
    </div>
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

  // Uses the translation if it exists, otherwise the English text given here
  const tr = (key, fallback) => {
    const value = t(key);
    return value !== key ? value : fallback;
  };

  if (!c) {
    return (
      <div className="page rec-page">
        <BackTitle to={BASE}>{t('rec.detailsTitle')}</BackTitle>
        <div className="rec-card">{t('rec.notSaved')}</div>
      </div>
    );
  }

  const user = JSON.parse(localStorage.getItem('user') || 'null') || {};
  const name = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ');
  const patientId = user.idNo || user.studentId || user.id || c.idNo;
  const course = user.course || user.program || c.course;
  const yearRaw = user.yearLevel || user.year;
  const yearText = /^\d+$/.test(String(yearRaw || ''))
    ? `${yearRaw}${{ 1: 'st', 2: 'nd', 3: 'rd' }[yearRaw] || 'th'} Year`
    : yearRaw;
  const courseLine = [course, yearText].filter(Boolean).join(' – ');
  const idLine = [patientId, tr('rec.student', 'Student')].filter(Boolean).join(' · ');

  const meds = c.noMedication ? tr('rec.noMeds', 'No medication prescribed') : c.medicines;
  const categoryLabel = c.category
    ? tr(`rec.cat.${c.category}`, CATEGORIES[c.category] || c.category)
    : '';

  // The browser's print window also has "Save as PDF"
  function printForm() {
    printConsultation({
      name,
      id: patientId,
      course: courseLine,
      email: user.email,
      phone: user.phone || user.contactNumber,
      date: tDate(lang, appt.date),
      c,
    });
  }

  return (
    <div className="page rec-page rd-page">
      <div className="rd-layout">
        {/* ===== Left column ===== */}
        <div className="rd-left">
          <section className="rd-card rd-patient">
            <span className="rd-active">{tr('rec.active', 'Active')}</span>
            <div className="rd-patient-top">
              <div className="rd-avatar"><RIcon name="user" size={26} /></div>
              <div>
                <h2>{show(name)}</h2>
                <p>{show(idLine)}</p>
                <p>{show(courseLine)}</p>
              </div>
            </div>
            <div className="rd-when">
              <div>
                <RIcon name="calendar" />
                <span>
                  <small>{t('rec.paperDate').replace(':', '') && tr('rec.date', 'Date')}</small>
                  <strong>{tDate(lang, appt.date)}</strong>
                </span>
              </div>
              <div>
                <RIcon name="clock" />
                <span>
                  <small>{tr('rec.time', 'Time')}</small>
                  <strong>{show(appt.time)}</strong>
                </span>
              </div>
            </div>
          </section>

          <RdCard icon="file" title={t('rec.boxComplaint')}>
            <Stack label={t('rec.f.chiefComplaint')} value={c.complaint} />
            <Stack label={t('rec.f.generalAppearance')} value={c.general} />
          </RdCard>

          <RdCard icon="file" title={t('rec.boxRemarks')}>
            <p className="rd-text">{show(c.remarks)}</p>
          </RdCard>
        </div>

        {/* ===== Right column ===== */}
        <section className="rd-main">
          <div className="rd-main-head">
            <div>
              <h2><RIcon name="file" size={20} /> {t('rec.detailsTitle')}</h2>
              <p>{tr('rec.readOnly', 'This consultation record is displayed in read-only mode.')}</p>
            </div>
            <div className="rd-head-btns">
              <button type="button" className="rd-btn outline" onClick={printForm}>
                <RIcon name="printer" size={14} />
                {tr('rec.printConsultation', 'Print Consultation')}
              </button>
              <button type="button" className="rd-btn solid" onClick={printForm}>
                <RIcon name="download" size={14} />
                {tr('rec.downloadPdf', 'Download PDF')}
              </button>
            </div>
          </div>

          <RdCard icon="activity" title={t('rec.boxVitals')} className="rd-inner">
            <div className="rd-two">
              <div>
                <Stack label={t('rec.f.height')} value={c.height} />
                <Stack label={t('rec.f.weight')} value={c.weight} />
                <Stack label={t('rec.f.bp')} value={c.bp} />
              </div>
              <div>
                <Stack label={t('rec.f.temp')} value={c.temp} />
                <Stack label={t('rec.f.pulse')} value={c.pulse} />
                <Stack label={tr('rec.f.o2', 'Oxygen Saturation')} value={c.o2} />
              </div>
            </div>
          </RdCard>

          <RdCard icon="stethoscope" title={tr('rec.boxPhysical', 'Physical Examination Findings')} className="rd-inner">
            <div className="rd-two">
              <div>
                <Line label={t('rec.f.skin')} value={c.skin} />
                <Line label={t('rec.f.heent')} value={c.heent} />
                <Line label={tr('rec.f.neck', 'Neck')} value={c.neck} />
                <Line label={t('rec.f.chest')} value={c.chest} />
                <Line label={t('rec.f.heart')} value={c.heart} />
              </div>
              <div>
                <Line label={t('rec.f.abdomen')} value={c.abdomen} />
                <Line label={tr('rec.f.genitourinary', 'Genitourinary')} value={c.genitourinary} />
                <Line label={tr('rec.f.extremities', 'Extremities')} value={c.extremities} />
                <Line label={tr('rec.f.neurologic', 'Neurologic')} value={c.neurologic} />
              </div>
            </div>
          </RdCard>

          <div className="rd-pair">
            <RdCard icon="dumbbell" title={tr('rec.boxMotor', 'Motor Examination')} className="rd-inner">
              <p className="rd-strong">{tr('rec.f.right', 'Right')}: {show(c.motorRight)}</p>
              <p className="rd-strong">{tr('rec.f.left', 'Left')}: {show(c.motorLeft)}</p>
            </RdCard>
            <RdCard icon="stethoscope" title={t('rec.boxDiagnosis')} className="rd-inner">
              <Line label={t('rec.f.diagnosis')} value={c.diagnosis} />
              <Line label={t('rec.f.treatment')} value={c.treatment} />
            </RdCard>
          </div>

          <div className="rd-pair">
            <RdCard icon="tag" title={tr('rec.boxCategory', 'Diagnosis Category')} className="rd-inner">
              <p className="rd-strong">{show(categoryLabel)}</p>
            </RdCard>
            <RdCard icon="pill" title={tr('rec.boxMedicines', 'Prescribed Medicines')} className="rd-inner">
              <p className="rd-strong rd-pre">{show(meds)}</p>
            </RdCard>
          </div>

          <RdCard icon="user" title={tr('rec.boxEntry', 'Entry Information')} className="rd-inner">
            <div className="rd-two">
              <div>
                <Line label={tr('rec.f.recordedBy', 'Recorded By')} value={c.recordedBy} />
                <Line label={tr('rec.f.role', 'Role')} value={c.recordedByRole || c.role} />
              </div>
              <div>
                <Line
                  label={tr('rec.f.dateTime', 'Date & Time')}
                  value={c.recordedAt || `${tDate(lang, appt.date)} · ${appt.time}`}
                />
                <Line label={tr('rec.f.modifiedBy', 'Last Modified By')} value={c.modifiedBy || c.recordedBy} />
              </div>
            </div>
          </RdCard>
        </section>
      </div>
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