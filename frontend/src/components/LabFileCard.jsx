import { useState } from 'react';
import Icon from './Icon';
import EyeIcon from './EyeIcon';
import { getFile } from '../data/fileStore';
import { useLanguage } from '../i18n/LanguageContext';
import { localeOf } from '../i18n/helpers';

function fmtSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function LabFileCard({ appt }) {
  const { t, lang } = useLanguage();
  const [missing, setMissing] = useState(false);
  const lab = appt.labFile;

  async function view() {
    setMissing(false);
    // Open the tab right away (inside the click) so the browser does not block it
    const win = window.open('', '_blank');
    try {
      const blob = lab.key ? await getFile(lab.key) : null;
      if (!blob) throw new Error('missing');
      const url = URL.createObjectURL(blob);
      if (win) win.location.href = url;
      else window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      if (win) win.close();
      setMissing(true);
    }
  }

  const uploaded = lab?.uploadedAt
    ? t('lab.uploadedOn', {
        date: new Date(lab.uploadedAt).toLocaleDateString(localeOf(lang), { month: 'short', day: 'numeric', year: 'numeric' }),
        size: fmtSize(lab.size),
      })
    : fmtSize(lab?.size);

  return (
    <section className="dn-card">
      <div className="dn-card-head">
        <h2><Icon name="file" size={16} /> {t('dn.labTitle')}</h2>
        {lab && <span className="dn-chip green">{t('dn.uploaded')}</span>}
      </div>

      {lab ? (
        <>
          <div className="dn-file">
            <span className="dn-file-ic">{String(lab.name).split('.').pop().toUpperCase().slice(0, 4)}</span>
            <div>
              <strong>{lab.name}</strong>
              <small>{uploaded}</small>
            </div>
            <button type="button" className="dn-btn outline small dn-view" onClick={view}>
              <EyeIcon off={false} /> {t('dn.viewFile')}
            </button>
          </div>
          {missing && <p className="dn-lab-msg" role="alert">{t('lab.unavailable')}</p>}
        </>
      ) : (
        <p className="dn-empty">{t('dn.noLab')}</p>
      )}
    </section>
  );
}