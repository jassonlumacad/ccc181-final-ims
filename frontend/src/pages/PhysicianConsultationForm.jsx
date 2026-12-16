import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { getAllAppointments, getConsultation, saveConsultation, updateAppointment } from '../data/appointmentStore';
import { accountByEmail, savedProfile, nameOf, idOf, courseOf, yearOf } from '../data/dentalData';
import { useLanguage } from '../i18n/LanguageContext';
import { tDate, trOr } from '../i18n/helpers';
import '../nurse.css';

const CATEGORIES = ['primary', 'respiratory', 'gastro', 'musculo', 'skin', 'infectious', 'injury', 'mental', 'dental', 'other'];

const EMPTY = {
  complaint: '',
  height: '', temp: '', weight: '', pulse: '', bp: '', o2: '',
  general: '',
  skin: '', chest: '', genitourinary: '', heent: '', heart: '', extremities: '', neck: '', abdomen: '', neurologic: '',
  motorRight: '', motorLeft: '',
  medicines: '', noMedication: false,
  diagnosis: '', category: '', treatment: '', remarks: '',
};

const findAppt = (email, id) =>
  getAllAppointments().find((a) => a.email === email && String(a.id) === String(id));

function validate(f) {
  const e = {};
  if (!f.diagnosis.trim()) e.diagnosis = 'nu.errRequired';
  if (!f.category) e.category = 'nu.errRequired';
  if (!f.treatment.trim()) e.treatment = 'nu.errRequired';
  if (!f.noMedication && !f.medicines.trim()) e.medicines = 'nu.errMeds';
  return e;
}

function stamp(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const day = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${day} · ${time}`;
}

function Field({ label, name, form, errors, onChange, placeholder, area, required, rows = 3, disabled }) {
  const { t } = useLanguage();
  const Tag = area ? 'textarea' : 'input';
  const extra = area ? { rows } : { type: 'text' };
  return (
    <div className="nu-cf-field">
      <label htmlFor={`ph-${name}`}>
        {label}
        {required && <span className="ck-req"> *</span>}
      </label>
      <Tag
        id={`ph-${name}`}
        className={`ck-input ${area ? 'nu-cf-area' : ''} ${disabled ? 'locked' : ''} ${errors[name] ? 'error' : ''}`}
        placeholder={placeholder}
        value={form[name]}
        onChange={onChange(name)}
        disabled={disabled}
        {...extra}
      />
      {errors[name] && <div className="ck-err">{t(errors[name])}</div>}
    </div>
  );
}

function ReadOnly({ label, value }) {
  return (
    <div className="nu-cf-field">
      <label>{label}</label>
      <input className="ck-input locked" type="text" value={value || '—'} readOnly tabIndex={-1} />
    </div>
  );
}

export default function PhysicianConsultationForm() {
  const { t, lang } = useLanguage();
  const { email, id } = useParams();
  const navigate = useNavigate();

  const appt = findAppt(email, id);
  const acc = accountByEmail(email);
  const p = { ...(acc || {}), ...savedProfile(email) };
  const [existing] = useState(() => getConsultation(email, id));
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(existing || {}) }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (Object.keys(errors).some((k) => errors[k])) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [errors]);

  const detailsPath = `/physician/appointments/${encodeURIComponent(email)}/${id}`;

  if (!appt || !existing) {
    return (
      <div className="dn-page">
        <Link to="/physician/appointments" className="dn-back">‹ {t('dn.back')}</Link>
        <div className="dn-card"><p className="dn-empty">{appt ? t('ph.formLocked') : t('dn.notFound')}</p></div>
      </div>
    );
  }

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }
  const me = nameOf(user, t('ph.profileName'));

  const onChange = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: '' }));
  };
  const common = { form, errors, onChange };
  const lock = { disabled: true };

  function toggleNoMeds(e) {
    const checked = e.target.checked;
    setForm((f) => ({ ...f, noMedication: checked, medicines: checked ? '' : f.medicines }));
    setErrors((x) => ({ ...x, medicines: '' }));
  }

  function submit() {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const now = new Date().toISOString();
    saveConsultation(email, id, {
      ...existing,
      ...form,
      finalized: true,
      finalizedBy: me,
      finalizedAt: now,
      modifiedBy: me,
      modifiedAt: now,
      savedAt: now,
    });
    updateAppointment(email, appt.id, { status: 'Completed' });
    navigate(detailsPath);
  }

  const sex = p.sex || p.gender || '';
  const phone = p.phone || p.phoneNumber || p.contactNumber || p.contact || '';
  const year = yearOf(p);
  const course = [courseOf(p), year && trOr(t, `opt.${year}`, year)].filter(Boolean).join(' - ');
  const hasErrors = Object.keys(errors).some((k) => errors[k]);

  return (
    <div className="dn-page nu-cf">
      <Link to={detailsPath} className="dn-back">‹ {t('dn.back')}</Link>
      <h1 className="dn-title">{t('nu.consultTitle')}</h1>

      <div className="nu-cf-bar">
        <span><b>{t('nu.cfPatient')}</b>{nameOf(p, email)}</span>
        <span><b>{t('nu.cfPatientId')}</b>{idOf(p) || '—'}</span>
        <span><b>{t('nu.cfDate')}</b>{tDate(lang, appt.date)}</span>
      </div>
      <p className="dn-sub">{t('ph.readonlyNote')}</p>

      {hasErrors && <div className="ck-err nu-cf-alert" role="alert">{t('nu.errFix')}</div>}

      <div className="nu-cf-grid">
        <div className="nu-cf-col">
          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="user" size={16} /> {t('nu.cfPatientInfo')}</h2></div>
            <div className="nu-cf-fields">
              <ReadOnly label={t('nu.cfSex')} value={sex && trOr(t, `opt.${sex}`, sex)} />
              <ReadOnly label={t('nu.cfCourse')} value={course} />
              <ReadOnly label={t('nu.cfContact')} value={phone} />
              <ReadOnly label={t('nu.cfEmail')} value={email} />
            </div>
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.cfComplaint')}</h2></div>
            <Field label={t('nu.cfComplaint')} name="complaint" area rows={2} {...common} {...lock} />
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.cfFindings')}</h2></div>
            <div className="nu-cf-fields three">
              <Field label={t('nu.cfSkin')} name="skin" {...common} {...lock} />
              <Field label={t('nu.cfChest')} name="chest" {...common} {...lock} />
              <Field label={t('nu.cfGenito')} name="genitourinary" {...common} {...lock} />
              <Field label={t('nu.cfHeent')} name="heent" {...common} {...lock} />
              <Field label={t('nu.cfHeart')} name="heart" {...common} {...lock} />
              <Field label={t('nu.cfExtrem')} name="extremities" {...common} {...lock} />
              <Field label={t('nu.cfNeck')} name="neck" {...common} {...lock} />
              <Field label={t('nu.cfAbdomen')} name="abdomen" {...common} {...lock} />
              <Field label={t('nu.cfNeuro')} name="neurologic" {...common} {...lock} />
            </div>
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.cfMeds')}</h2></div>
            <Field
              label={t('nu.cfMeds')}
              name="medicines"
              area
              rows={3}
              required
              placeholder={t('nu.cfMedsPh')}
              disabled={form.noMedication}
              {...common}
            />
            <label className="nu-cf-check">
              <input type="checkbox" checked={form.noMedication} onChange={toggleNoMeds} />
              {t('nu.cfNoMeds')}
            </label>
          </section>
        </div>

        <div className="nu-cf-col">
          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.cfVitals')}</h2></div>
            <div className="nu-cf-fields two">
              <Field label={t('nu.cfHeight')} name="height" {...common} {...lock} />
              <Field label={t('nu.cfTemp')} name="temp" {...common} {...lock} />
              <Field label={t('nu.cfWeight')} name="weight" {...common} {...lock} />
              <Field label={t('nu.cfPulse')} name="pulse" {...common} {...lock} />
              <Field label={t('nu.cfBp')} name="bp" {...common} {...lock} />
              <Field label={t('nu.cfO2')} name="o2" {...common} {...lock} />
            </div>
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="user" size={16} /> {t('nu.cfGeneral')}</h2></div>
            <Field label={t('nu.cfGeneral')} name="general" area rows={2} {...common} {...lock} />
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.cfMotor')}</h2></div>
            <div className="nu-cf-fields two">
              <Field label={t('nu.cfRight')} name="motorRight" {...common} {...lock} />
              <Field label={t('nu.cfLeft')} name="motorLeft" {...common} {...lock} />
            </div>
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.cfDiagnosis')}</h2></div>
            <div className="nu-cf-fields two">
              <Field label={t('nu.cfDiagnosis')} name="diagnosis" required placeholder={t('nu.cfDiagnosisPh')} {...common} />
              <div className="nu-cf-field">
                <label htmlFor="ph-category">
                  {t('nu.cfCategory')}<span className="ck-req"> *</span>
                </label>
                <select
                  id="ph-category"
                  className={`ck-input ${errors.category ? 'error' : ''}`}
                  value={form.category}
                  onChange={onChange('category')}
                >
                  <option value="">{t('nu.cfCategoryPh')}</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{t(`nu.cat.${c}`)}</option>)}
                </select>
                {errors.category && <div className="ck-err">{t(errors.category)}</div>}
              </div>
            </div>
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.cfTreatment')}</h2></div>
            <Field
              label={t('nu.cfTreatment')}
              name="treatment"
              area
              rows={3}
              required
              placeholder={t('nu.cfTreatmentPh')}
              {...common}
            />
          </section>

          <section className="dn-card nu-cf-card">
            <div className="dn-card-head"><h2><Icon name="file" size={16} /> {t('nu.remarks')}</h2></div>
            <Field label={t('nu.remarks')} name="remarks" area rows={2} placeholder={t('nu.remarksPh')} {...common} />
          </section>
        </div>
      </div>

      <div className="nu-cf-foot">
        <div className="nu-cf-entry">
          <div>
            <strong>{t('nu.cfEntry')}</strong>
            <span>{t('nu.cfEntryNote')}</span>
          </div>
          <div>
            <span>{t('nu.cfRecordedBy')}</span>
            <strong>{existing.recordedBy || '—'}</strong>
          </div>
          <div>
            <span>{t('nu.cfRole')}</span>
            <strong>{t('role.nurse')}</strong>
          </div>
          <div>
            <span>{t('nu.cfDateTime')}</span>
            <strong>{stamp(existing.recordedAt || existing.savedAt)}</strong>
          </div>
          <div>
            <span>{t('nu.cfModifiedBy')}</span>
            <strong>{existing.modifiedBy ? `${existing.modifiedBy} · ${stamp(existing.modifiedAt || existing.savedAt)}` : '—'}</strong>
          </div>
        </div>

        <div className="nu-cf-actions">
          <button type="button" className="ck-btn outline" onClick={() => navigate(detailsPath)}>
            {t('common.cancel')}
          </button>
          <button type="button" className="ck-btn solid" onClick={submit}>
            {t('ph.finalize')}
          </button>
        </div>
      </div>
    </div>
  );
}