import Modal from './Modal';
import { useLanguage } from '../i18n/LanguageContext';

/* The centered "Mark as Completed?" / "Mark as No-Show?" pop-up from the Figma.
   tone: "green" | "red", icon: an SVG element, summary: { name, line1, line2 } */
export default function StaffConfirmModal({
  tone = 'green', icon, title, text, summary, children, note, confirmLabel, onConfirm, onClose,
}) {
  const { t } = useLanguage();

  return (
    <Modal onClose={onClose}>
      <div className="ck-confirm">
        <span className={`ck-confirm-icon ${tone}`}>{icon}</span>
        <h3>{title}</h3>
        <p className="ck-confirm-text">{text}</p>

        {summary && (
          <div className="ck-summary">
            <strong>{summary.name}</strong>
            <span>{summary.line1}</span>
            <span>{summary.line2}</span>
          </div>
        )}

        {children}
        {note && <p className="ck-confirm-note">{note}</p>}

        <button type="button" className={`ck-confirm-btn ${tone}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" className="ck-cancel-btn" onClick={onClose}>
          {t('common.cancel')}
        </button>
      </div>
    </Modal>
  );
}