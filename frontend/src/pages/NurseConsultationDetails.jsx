import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { getAllAppointments, getConsultation } from '../data/appointmentStore';
import { printConsultation } from '../data/consultationPdf';
import { accountByEmail, savedProfile, nameOf, typeOf, idOf, courseOf, yearOf } from '../data/dentalData';
import { useLanguage } from '../i18n/LanguageContext';
import { tDate, trOr } from '../i18n/helpers';
import '../nurse.css';

function stamp(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const day = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${day} · ${time}`;
}

function Row({ label, value }) {
  return (
    <div className="nu-dv-row">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

function Card({ icon = 'file', title, children }) {
  return (
    <section className="dn-card nu-dv-card">
      <div className="dn-card-head"><h2><Icon name={icon} size={16} /> {title}</h2></div>
      {children}
    </section>
  );
}

/* base = "/nurse" or "/physician" (where the Back link goes) */
export default function NurseConsultationDetails({ base = '/nurse' }) {
  const { t, lang } = useLanguage();
  const { email, id } = useParams();

  const backPath = `${base}/patients/${encodeURIComponent(email)}`;
  const appt = getAllAppointments().find(
    (a) => String(a.email).toLowerCase() === String(email).toLowerCase() && String(a.id) === String(id)
  );
  const c = getConsultation(email, id) || {};

  const acc = accountByEmail(email);
  const p = { ...(acc || {}), ...savedProfile(email) };
  const year = yearOf(p);
  const course = [courseOf(p), year && trOr(t, `opt.${year}`, year)].filter(Boolean).join(' – ');
  const recordedAt = c.recordedAt || c.savedAt;
  const modifiedAt = c.modifiedAt || c.savedAt;

  // Print and Download PDF both open the printable form (choose "Save as PDF" to download)
  const makePdf = () =>
    printConsultation({
      name: nameOf(p, email),
      id: idOf(p),
      course,
      email,
      phone: p.phone || p.phoneNumber || p.contactNumber || p.contact || '',
      date: appt?.date || '',
      c,
    });

  return (
    <div className="dn-page nu-dv">
      <Link to={backPath} className="dn-back dn-noprint">‹ {t('nu.backProfile')}</Link>

      <div className="nu-dv-grid">
        {/* ---------- Left ---------- */}
        <div className="nu-dv-col">
          <section className="dn-card nu-dv-card">
            <div className="dn-person">
              <span className="dn-avatar big"><Icon name="user" size={28} /></span>
              <div>
                <strong className="dn-person-name">{nameOf(p, email)}</strong>
                <span>{[idOf(p), t(`role.${typeOf(p)}`)].filter(Boolean).join(' · ')}</span>
                {course && <span>{course}</span>}
              </div>
              <span className="dn-chip green">{t('dn.active')}</span>
            </div>
            <div className="nu-dv-two" style={{ marginTop: 12 }}>
              <Row label={t('nu.date')} value={appt ? tDate(lang, appt.date) : ''} />
              <Row label={t('nu.time')} value={appt?.time} />
            </div>
          </section>

          <Card title={t('nu.detComplaintGeneral')}>
            <Row label={t('nu.cfComplaint')} value={c.complaint} />
            <Row label={t('nu.cfGeneral')} value={c.general} />
          </Card>

          <Card title={t('nu.remarks')}>
            <strong>{c.remarks || '—'}</strong>
          </Card>
        </div>

        {/* ---------- Right ---------- */}
        <div className="nu-dv-col">
          <section className="dn-card nu-dv-card">
            <div className="nu-dv-top">
              <div>
                <h2 className="nu-dv-h">{t('nu.detTitle')}</h2>
                <small>{t('nu.detSub')}</small>
              </div>
              <div className="nu-dv-btns dn-noprint">
                <button type="button" className="dn-btn outline small" onClick={makePdf}>
                  {t('nu.print')}
                </button>
                <button type="button" className="dn-btn small" onClick={makePdf}>
                  {t('nu.download')}
                </button>
              </div>
            </div>
          </section>

          <Card title={t('nu.cfVitals')}>
            <div className="nu-dv-two">
              <Row label={t('nu.cfHeight')} value={c.height} />
              <Row label={t('nu.cfTemp')} value={c.temp} />
              <Row label={t('nu.cfWeight')} value={c.weight} />
              <Row label={t('nu.cfPulse')} value={c.pulse} />
              <Row label={t('nu.cfBp')} value={c.bp} />
              <Row label={t('nu.cfO2')} value={c.o2} />
            </div>
          </Card>

          <Card title={t('nu.cfFindings')}>
            <div className="nu-dv-two">
              <Row label={t('nu.cfSkin')} value={c.skin} />
              <Row label={t('nu.cfAbdomen')} value={c.abdomen} />
              <Row label={t('nu.cfHeent')} value={c.heent} />
              <Row label={t('nu.cfGenito')} value={c.genitourinary} />
              <Row label={t('nu.cfNeck')} value={c.neck} />
              <Row label={t('nu.cfExtrem')} value={c.extremities} />
              <Row label={t('nu.cfChest')} value={c.chest} />
              <Row label={t('nu.cfNeuro')} value={c.neurologic} />
              <Row label={t('nu.cfHeart')} value={c.heart} />
            </div>
          </Card>

          <div className="nu-dv-two">
            <Card title={t('nu.cfMotor')}>
              <Row label={t('nu.cfRight')} value={c.motorRight} />
              <Row label={t('nu.cfLeft')} value={c.motorLeft} />
            </Card>
            <Card title={t('nu.detDiagTreat')}>
              <Row label={t('nu.cfDiagnosis')} value={c.diagnosis} />
              <Row label={t('nu.cfTreatment')} value={c.treatment} />
            </Card>
          </div>

          <div className="nu-dv-two">
            <Card title={t('nu.cfCategory')}>
              <strong>{c.category ? t(`nu.cat.${c.category}`) : '—'}</strong>
            </Card>
            <Card title={t('nu.cfMeds')}>
              <strong>{c.noMedication ? t('nu.cfNoMeds') : c.medicines || '—'}</strong>
            </Card>
          </div>

          <Card icon="user" title={t('nu.cfEntry')}>
            <div className="nu-dv-two">
              <Row label={t('nu.cfRecordedBy')} value={c.recordedBy} />
              <Row label={t('nu.cfDateTime')} value={recordedAt ? stamp(recordedAt) : ''} />
              <Row label={t('nu.cfRole')} value={t('role.nurse')} />
              <Row label={t('nu.cfModifiedBy')} value={c.modifiedBy ? `${c.modifiedBy} · ${stamp(modifiedAt)}` : ''} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}