import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import { getConsultation } from '../data/appointmentStore';
import {
  accountByEmail, nameOf, typeOf, idOf, courseOf, yearOf, recordOf, savedProfile, ageOf, stampOf,
} from '../data/dentalData';
import { scopedAppointments } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tDate, trOr } from '../i18n/helpers';

export default function StaffPatientProfile({ base, dentalOnly = false, consultView = false }) {
  const { t, lang } = useLanguage();
  const { email } = useParams();
  const [tab, setTab] = useState('health');
  const [showInfo, setShowInfo] = useState(false);

  const acc = accountByEmail(email);
  if (!acc) {
    return (
      <div className="dn-page">
        <Link to={`${base}/patients`} className="dn-back">‹ {t('dn.backRecords')}</Link>
        <div className="dn-card"><p className="dn-empty">{t('dn.patientNotFound')}</p></div>
      </div>
    );
  }

  const p = { ...acc, ...savedProfile(email) };
  const rec = recordOf(email);
  const year = yearOf(p);
  const course = [courseOf(p), year && trOr(t, `opt.${year}`, year)].filter(Boolean).join(' – ');
  const age = ageOf(p.birthdate);
  const sex = p.sex ? trOr(t, `opt.${p.sex}`, p.sex) : '';
  const phone = p.phone || p.contactNumber || '';
  const emergency = rec.emergency || [p.emergencyName, p.emergencyPhone].filter(Boolean).join(' - ');
  const dash = t('dn.notRecorded');

  const rows = [
    [t('dn.ageSex'), [age, sex].filter(Boolean).join(' / ') || dash],
    [t('dn.blood'), rec.bloodType || p.bloodType || dash],
    [t('dn.allergies'), rec.allergies || dash],
    [t('dn.conditions'), rec.existingConditions || dash],
    [t('dn.history'), rec.healthHistory || t('dn.noHistory')],
    [t('dn.emergency'), emergency || dash],
  ];

  const visits = scopedAppointments(dentalOnly)
    .filter((a) => String(a.email).toLowerCase() === String(email).toLowerCase() && a.status === 'Completed')
    .sort((a, b) => stampOf(b) - stampOf(a));

  const infoRows = [
    [t('dn.fullName'), nameOf(p)],
    [t('dn.patientId'), idOf(p) || '—'],
    [t('dn.colType'), t(`role.${typeOf(p)}`)],
    [t('dn.course'), course || '—'],
    [t('dn.email'), p.email],
    [t('dn.phone'), phone || '—'],
    [t('dn.birthdate'), p.birthdate || '—'],
    [t('dn.address'), p.address || '—'],
  ];

  return (
    <div className="dn-page">
      <Link to={`${base}/patients`} className="dn-back">‹ {t('dn.backRecords')}</Link>
      <h1 className="dn-title">{t('dn.profileTitle')}</h1>

      <div className="dn-profile-grid">
        <section className="dn-card dn-person-card">
          <div className="dn-person">
            <span className="dn-avatar big"><Icon name="user" size={28} /></span>
            <div>
              <strong className="dn-person-name">{nameOf(p)}</strong>
              <span>{[idOf(p), t(`role.${typeOf(p)}`)].filter(Boolean).join(' · ')}</span>
              {course && <span>{course}</span>}
            </div>
            <span className="dn-chip green">{t('dn.active')}</span>
          </div>
          <ul className="dn-contact">
            <li>{p.email}</li>
            {phone && <li>{phone}</li>}
            {p.department && <li>{p.department}</li>}
          </ul>
          <button type="button" className="dn-btn outline block" onClick={() => setShowInfo(true)}>
            {t('dn.viewInfo')}
          </button>
        </section>

        <section>
          <div className="dn-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'health'} className={tab === 'health' ? 'active' : ''} onClick={() => setTab('health')}>
              {t('dn.tabHealth')}
            </button>
            <button type="button" role="tab" aria-selected={tab === 'history'} className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>
              {t('dn.tabHistory')}
            </button>
          </div>

          {tab === 'health' ? (
            <div className="dn-card">
              <h2 className="dn-h2">{t('dn.tabHealth')}</h2>
              <dl className="dn-dl wide">
                {rows.map(([label, value]) => (
                  <div key={label} className="dn-dl-row">
                    <dt>{label}</dt>
                    <dd style={{ whiteSpace: 'pre-line' }}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <div>
              <h2 className="dn-h2">{t('dn.tabHistory')}</h2>
              {visits.length === 0 ? (
                <div className="dn-card"><p className="dn-empty">{t('dn.noConsults')}</p></div>
              ) : (
                visits.map((a) => {
                  const c = getConsultation(a.email, a.id);
                  const detailsTo = consultView
                    ? `${base}/patients/${encodeURIComponent(a.email)}/consultation/${a.id}`
                    : `${base}/appointments/${encodeURIComponent(a.email)}/${a.id}`;
                  return (
                    <article key={a.id} className={`dn-card dn-visit${consultView ? ' nu-visit' : ''}`}>
                      <div className="dn-card-head">
                        <strong>{tDate(lang, a.date)}</strong>
                        <span className="badge badge-completed">{t('status.completed')}</span>
                      </div>
                      <p><b>{t('dn.diagnosis')}</b> {c?.diagnosis || '—'}</p>
                      <p><b>{t('dn.treatment')}</b> {c?.treatment || '—'}</p>
                      <Link
                        className="dn-link"
                        to={detailsTo}
                        style={{ display: 'block', width: 'fit-content', marginLeft: 'auto', alignSelf: 'flex-end', justifySelf: 'end' }}
                      >
                        {t('dn.viewDetails')}
                      </Link>
                    </article>
                  );
                })
              )}
            </div>
          )}
        </section>
      </div>

      {showInfo && (
        <Modal onClose={() => setShowInfo(false)}>
          <h3>{t('dn.infoTitle')}</h3>
          <dl className="dn-dl wide">
            {infoRows.map(([label, value]) => (
              <div key={label} className="dn-dl-row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={() => setShowInfo(false)}>{t('common.close')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}