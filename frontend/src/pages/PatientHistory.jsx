import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import {
  TIME_SLOTS, getAppointments, saveAppointments, formatDate, takenSlots, toTime, LOCATION,
} from '../data/appointmentStore';
import { getFile } from '../data/fileStore';
import { useLanguage } from '../i18n/LanguageContext';
import { localeOf, tStatus, tPurpose, tDate } from '../i18n/helpers';

/* Tab values stay in English because they are compared with the saved status.
   The text on the tab is translated. */
const TABS = ['All', 'Confirmed', 'Completed', 'Cancelled', 'No-Show'];

// Only these two can be cancelled or rescheduled (same as your Figma cards)
const canCancel = (a) => ['pending', 'confirmed'].includes(a.status.toLowerCase());

function fmtSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ---------- date helpers (for the reschedule picker) ---------- */
function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
// Start time of a slot like "8:30-9:00 AM" or "1:00-1:30 PM", in minutes
function slotStartMinutes(text) {
  const match = String(text).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return NaN;
  let h = Number(match[1]);
  const m = Number(match[2]);
  const ap = /PM/i.test(text) ? 'PM' : 'AM';
  if (ap === 'PM' && h !== 12 && h !== 11) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}
function longDate(d, locale) {
  return d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

const styles = (
  <style>{`
    /* ===== My Appointments (Figma) ===== */
    .ps-main .page.hist-page {
      max-width: none; margin: 0; padding: 28px 32px 48px; position: relative;
    }
    .hist-page h2 { font-size: 28px; line-height: 1.2; font-weight: 700; margin: 0 0 4px; color: #174c3c; }
    .hist-sub { display: block; font-size: 13px; color: #6b7a73; margin: 0 0 20px; }

    /* Search box with icon */
    .hist-searchbox { position: relative; }
    .hist-searchbox svg {
      position: absolute; left: 16px; top: 50%; transform: translateY(-50%);
      color: #26332e; pointer-events: none;
    }
    .hist-search-input {
      width: 100%; padding: 13px 16px 13px 44px; border: 1px solid #d5dfda;
      border-radius: 12px; background: #fff; color: #26332e;
      font: inherit; font-size: 13px; outline: none;
    }
    .hist-search-input::placeholder { color: #6b7a73; }
    .hist-search-input:focus { border-color: #256b55; box-shadow: 0 0 0 3px rgba(37, 107, 85, 0.12); }

    .hist-page .tabs { gap: 20px; margin: 16px 0 16px; }
    .hist-page .tab { font-size: 12px; }

    /* Appointment cards */
    .hist-list { display: flex; flex-direction: column; gap: 12px; }
    .hist-item {
      display: flex; align-items: center; gap: 20px; padding: 16px 22px;
      background: #fff; border: 1px solid #dfe8e3; border-radius: 14px;
      box-shadow: 0 1px 3px rgba(23, 76, 60, 0.04);
    }
    .hist-main { flex: 0 0 32%; min-width: 0; }
    .hist-ref { display: block; font-size: 11px; color: #6b7a73; margin-bottom: 2px; }
    .hist-purpose { display: block; font-size: 17px; font-weight: 700; color: #26332e; line-height: 1.3; }
    .hist-meta { flex: 1; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; min-width: 0; }
    .hist-when { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #26332e; }
    .hist-when svg { color: #256b55; flex-shrink: 0; }
    .hist-btns { margin-left: auto; display: flex; gap: 10px; flex-shrink: 0; }
    .hist-btns .btn { width: auto; min-height: 0; padding: 7px 18px; font-size: 12px; border-radius: 10px; }

    /* Green message goes to the top right, like the Figma */
    .hist-toast { position: absolute; top: 28px; right: 32px; margin: 0; }

    /* Empty states */
    .hist-empty { background: #fff; border: 1px solid #cfdad4; border-radius: 12px; padding: 40px 16px; }
    .hist-empty .hist-block { width: auto; margin: 12px 4px 0; padding: 8px 20px; font-size: 13px; }

    /* Lab file box inside the View pop-up */
    .hist-lab { margin-top: 14px; }
    .hist-lab-title { margin: 0 0 6px; font-size: 12px; font-weight: 700; color: #26332e; }
    .hist-lab-file {
      display: flex; align-items: center; gap: 10px; padding: 10px 12px;
      border: 1px solid #dfe8e3; border-radius: 10px; background: #fff;
    }
    .hist-lab-ic {
      min-width: 34px; height: 34px; padding: 0 4px; border-radius: 8px;
      background: #fdecea; color: #c0392b; display: inline-flex;
      align-items: center; justify-content: center; font-size: 9px; font-weight: 700;
    }
    .hist-lab-text { flex: 1; min-width: 0; }
    .hist-lab-text strong {
      display: block; font-size: 12px; color: #26332e;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .hist-lab-text small { font-size: 10px; color: #6b7c74; }
    .hist-lab-btn {
      padding: 6px 12px; border-radius: 8px; border: 1.5px solid #17483a;
      background: #eef6f1; color: #17483a; font: inherit; font-size: 12px;
      font-weight: 600; cursor: pointer; white-space: nowrap;
    }
    .hist-lab-btn:hover { background: #dcebe4; }
    .hist-lab-msg { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: #c0392b; }

    /* Pop-up buttons: stacked on phone */
    .hist-actions { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
    .hist-actions .hist-block { margin-top: 0; }

    /* ===== Reschedule pop-up (Figma) ===== */
    .hist-overlay .hist-modal.rs-modal { max-width: 400px; padding: 26px 24px 22px; border-radius: 22px; }
    .rs-title { margin: 0 0 4px; text-align: center; font-size: 22px; font-weight: 700; color: #174c3c; }
    .rs-sub { margin: 0 0 18px; text-align: center; font-size: 12px; color: #6b7a73; }
    .rs-box { border: 1px solid #dfe8e3; border-radius: 12px; padding: 2px 14px; margin-bottom: 18px; }
    .rs-row {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      padding: 10px 0; font-size: 12px; border-bottom: 1px solid #e8eeea;
    }
    .rs-row:last-child { border-bottom: 0; }
    .rs-row > span { color: #6b7a73; }
    .rs-row > strong { text-align: right; font-weight: 500; color: #26332e; }
    .rs-label { display: block; margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #26332e; }
    .rs-label .req { color: #d93a2b; }
    .rs-field {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      width: 100%; padding: 11px 12px; border: 1px solid #d5dfda; border-radius: 10px;
      background: #fff; color: #26332e; font: inherit; font-size: 12px; text-align: left; cursor: pointer;
    }
    .rs-field.placeholder { color: #8a9a92; }
    .rs-field.error { border-color: #d93a2b; background: #fdf3f1; }
    .rs-field svg { color: #3c4a44; flex-shrink: 0; }
    .rs-err { margin-top: 6px; font-size: 12px; color: #d93a2b; }
    .rs-note { margin: 12px 0 16px; font-size: 10px; line-height: 1.5; color: #6b7a73; }
    .rs-btn {
      display: flex; align-items: center; justify-content: center; width: 100%;
      padding: 12px 16px; border-radius: 10px; border: 1.5px solid #256b55;
      font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
    }
    .rs-btn-outline { background: #fff; color: #174c3c; margin-bottom: 10px; }
    .rs-btn-outline:hover { background: #eef5f1; }
    .rs-btn-primary { background: #256b55; color: #fff; }
    .rs-btn-primary:hover { background: #1d5a45; }

    /* Date & time picker that opens from the Reschedule pop-up */
    .rs-backdrop {
      position: fixed; inset: 0; z-index: 500; padding: 20px;
      background: rgba(15, 40, 32, 0.55); display: flex; align-items: center; justify-content: center;
    }
    .rs-sheet {
      width: 100%; max-width: 400px; max-height: 90vh; overflow-y: auto;
      background: #fff; border-radius: 16px; padding: 20px 22px 22px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
    }
    .rs-sheet-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .rs-sheet-title { font-size: 15px; font-weight: 700; margin: 0; color: #26332e; }
    .rs-x { background: none; border: none; font-size: 22px; line-height: 1; color: #6b7a73; cursor: pointer; padding: 0 4px; }
    .rs-month { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 13px; color: #26332e; }
    .rs-month button { background: none; border: none; font-size: 20px; cursor: pointer; color: #26332e; padding: 0 8px; }
    .rs-month button:disabled { color: #c3cdc8; cursor: default; }
    .rs-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
    .rs-wd { text-align: center; font-size: 11px; color: #6b7a73; padding: 4px 0; }
    .rs-day {
      height: 34px; border-radius: 8px; border: 1px solid #dfe8e3; background: #fff;
      font: inherit; font-size: 12px; color: #26332e; cursor: pointer;
    }
    .rs-day:hover:not(:disabled):not(.sel) { background: #eef5f1; }
    .rs-day:disabled { background: #eef3f0; border-color: #eef3f0; color: #b5c0ba; cursor: default; }
    .rs-day.sel { background: #174c3c; border-color: #174c3c; color: #fff; font-weight: 700; }
    .rs-subhead { font-size: 13px; font-weight: 700; margin: 16px 0 8px; color: #26332e; }
    .rs-times { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .rs-time {
      padding: 9px 0; border-radius: 8px; border: 1px solid #dfe8e3; background: #fff;
      font: inherit; font-size: 12px; color: #26332e; cursor: pointer;
    }
    .rs-time:hover:not(:disabled):not(.sel) { background: #eef5f1; }
    .rs-time:disabled { background: #eef3f0; border-color: #eef3f0; color: #b5c0ba; cursor: default; }
    .rs-time.sel { background: #174c3c; border-color: #174c3c; color: #fff; font-weight: 700; }
    .rs-legend { display: flex; gap: 14px; margin-top: 12px; font-size: 11px; color: #6b7a73; }
    .rs-legend .dot { display: inline-block; width: 10px; height: 10px; margin-right: 4px; border-radius: 2px; border: 1px solid #dfe8e3; }
    .rs-legend .dot.sel { background: #174c3c; border-color: #174c3c; }
    .rs-legend .dot.av { background: #fff; }
    .rs-legend .dot.full { background: #eef3f0; border-color: #eef3f0; }
    .rs-mt { margin-top: 14px; }

    /* Phone + tablet: cards stack */
    @media (max-width: 900px) {
      .ps-main .page.hist-page { padding: 22px 16px 90px; }
      .hist-item { flex-direction: column; align-items: flex-start; gap: 10px; padding: 16px; }
      .hist-main { flex: none; width: 100%; }
      .hist-meta { width: 100%; }
      .hist-btns { margin-left: 0; width: 100%; }
      .hist-btns .btn { flex: 1; }
      .hist-toast { top: 22px; right: 16px; }
    }

    /* Laptop / desktop pop-ups: left-aligned text, small buttons on the right */
    @media (min-width: 1024px) {
      .hist-overlay .hist-modal { max-width: 460px; padding: 20px 22px; }
      .hist-overlay .hist-modal.rs-modal { max-width: 400px; padding: 26px 24px 22px; }
      .hist-center { text-align: left; }
      .hist-actions { flex-direction: row; justify-content: flex-end; margin-top: 16px; }
      .hist-actions .hist-block { width: auto; padding: 8px 18px; font-size: 13px; }
      .hist-overlay .hist-actions .hist-danger {
        background: var(--green-700); color: #fff; border-color: var(--green-700);
      }
    }
  `}</style>
);

function StatusBadge({ status }) {
  const { t } = useLanguage();
  // The CSS class keeps the English status, so the colours do not change
  return <span className={`badge badge-${status.toLowerCase()}`}>{tStatus(t, status)}</span>;
}

// Dark background + white box. Click outside or press Esc to close.
function Overlay({ onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="hist-overlay" onClick={onClose}>
      <div className="hist-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function DetailsModal({ appt, onClose, onCancel, onBook }) {
  const { t, lang } = useLanguage();
  const [labMissing, setLabMissing] = useState(false);
  const status = appt.status.toLowerCase();
  const lab = appt.labFile;
  const rows = [
    [t('hist.ref'), appt.ref],
    [t('hist.purpose'), tPurpose(t, appt.purpose)],
    [t('hist.date'), tDate(lang, appt.date)],
    [t('hist.time'), appt.time],
    [t('hist.location'), appt.location || LOCATION],
  ];

  async function viewLab() {
    setLabMissing(false);
    // Open the tab right away (inside the click) so the browser does not block it
    const win = window.open('', '_blank');
    try {
      const blob = lab?.key ? await getFile(lab.key) : null;
      if (!blob) throw new Error('missing');
      const url = URL.createObjectURL(blob);
      if (win) win.location.href = url;
      else window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      if (win) win.close();
      setLabMissing(true);
    }
  }

  return (
    <Overlay onClose={onClose}>
      <div className="hist-modal-head">
        <h3>{t('hist.details')}</h3>
        <button className="hist-x" onClick={onClose} aria-label={t('common.close')}>×</button>
      </div>

      <StatusBadge status={appt.status} />

      <div className="hist-rows">
        {rows.map(([label, value]) => (
          <div key={label} className="hist-row">
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {lab && (
        <div className="hist-lab">
          <p className="hist-lab-title">{t('dn.labTitle')}</p>
          <div className="hist-lab-file">
            <span className="hist-lab-ic">
              {String(lab.name).split('.').pop().toUpperCase().slice(0, 4)}
            </span>
            <div className="hist-lab-text">
              <strong>{lab.name}</strong>
              <small>{fmtSize(lab.size)}</small>
            </div>
            <button type="button" className="hist-lab-btn" onClick={viewLab}>
              {t('dn.viewFile')}
            </button>
          </div>
          {labMissing && <p className="hist-lab-msg" role="alert">{t('lab.unavailable')}</p>}
        </div>
      )}

      <p className="muted-small">{t(`hist.note.${status}`)}</p>

      <div className="hist-actions">
        {/* Pending + Confirmed: Close (outline) and Cancel Appointment */}
        {canCancel(appt) && (
          <>
            <button className="btn btn-outline hist-block" onClick={onClose}>{t('common.close')}</button>
            <button className="btn btn-outline hist-danger hist-block" onClick={onCancel}>
              {t('hist.cancelAppt')}
            </button>
          </>
        )}

        {/* No-Show: Close (outline) and Book Appointment */}
        {status === 'no-show' && (
          <>
            <button className="btn btn-outline hist-block" onClick={onClose}>{t('common.close')}</button>
            <button className="btn btn-primary hist-block" onClick={onBook}>{t('hist.bookAppt')}</button>
          </>
        )}

        {/* Completed + Cancelled: just a solid Close button */}
        {(status === 'completed' || status === 'cancelled') && (
          <button className="btn btn-primary hist-block" onClick={onClose}>{t('common.close')}</button>
        )}
      </div>
    </Overlay>
  );
}

function CancelModal({ appt, onKeep, onConfirm }) {
  const { t, lang } = useLanguage();
  return (
    <Overlay onClose={onKeep}>
      <h3 className="hist-center">{t('hist.cancelTitle')}</h3>
      <p className="muted-small hist-center">{t('hist.cancelWarn')}</p>

      <div className="hist-summary">
        <strong>{appt.ref} | {tPurpose(t, appt.purpose)}</strong>
        <span>{tDate(lang, appt.date)} · {appt.time}</span>
        <span>{t('hist.statusLine', { status: tStatus(t, appt.status) })}</span>
      </div>

      <div className="hist-actions">
        <button className="btn btn-outline hist-block" onClick={onKeep}>{t('hist.keep')}</button>
        <button className="btn btn-primary hist-block" onClick={onConfirm}>{t('hist.yesCancel')}</button>
      </div>
    </Overlay>
  );
}

/* ---------- Date & time picker used by the Reschedule pop-up ---------- */
function RescheduleSheet({ initial, tr, onConfirm, onClose }) {
  const { t, lang } = useLanguage();
  const locale = localeOf(lang);
  const today = startOfDay(new Date());
  const startDate = initial?.date || today;
  const [view, setView] = useState(new Date(startDate.getFullYear(), startDate.getMonth(), 1));
  const [selDate, setSelDate] = useState(initial?.date || null);
  const [selTime, setSelTime] = useState(initial?.time || '');
  const [err, setErr] = useState('');

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const y = view.getFullYear();
  const m = view.getMonth();
  const firstWeekday = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(y, m, d));

  const canPrev = view.getTime() > new Date(today.getFullYear(), today.getMonth(), 1).getTime();
  const canNext = view.getTime() < new Date(today.getFullYear(), today.getMonth() + 3, 1).getTime();

  const isDisabled = (d) => d < today || d.getDay() === 0 || d.getDay() === 6;

  const taken = selDate ? takenSlots(formatDate(selDate)) : [];
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isUnavailable = (slotText) =>
    taken.includes(slotText) || (selDate && sameDay(selDate, today) && slotStartMinutes(slotText) <= nowMin);

  function pickDate(d) {
    setSelDate(d);
    setSelTime('');
    setErr('');
  }
  function pickTime(slotText) {
    if (!selDate) {
      setErr(t('book.errSelectDateFirst'));
      return;
    }
    setSelTime(slotText);
    setErr('');
  }
  function confirm() {
    if (!selDate) return setErr(t('book.errSelectDate'));
    if (!selTime) return setErr(t('book.errSelectTime'));
    return onConfirm(selDate, selTime);
  }

  return (
    <div className="rs-backdrop" onClick={onClose}>
      <div
        className="rs-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={tr('hist.rsPickTitle', 'Select new date & time')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rs-sheet-head">
          <h3 className="rs-sheet-title">{t('book.sheetTitle')}</h3>
          <button type="button" className="rs-x" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>

        <div className="rs-month">
          <button type="button" disabled={!canPrev} onClick={() => setView(new Date(y, m - 1, 1))} aria-label={t('book.prevMonth')}>‹</button>
          <strong>{view.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</strong>
          <button type="button" disabled={!canNext} onClick={() => setView(new Date(y, m + 1, 1))} aria-label={t('book.nextMonth')}>›</button>
        </div>

        <div className="rs-grid">
          {t('book.weekdays').split(',').map((w, i) => (
            <div key={i} className="rs-wd">{w}</div>
          ))}
          {cells.map((d, i) =>
            d === null ? (
              <div key={i} />
            ) : (
              <button
                key={i}
                type="button"
                disabled={isDisabled(d)}
                className={`rs-day ${selDate && sameDay(selDate, d) ? 'sel' : ''}`}
                onClick={() => pickDate(d)}
              >
                {d.getDate()}
              </button>
            )
          )}
        </div>

        <h4 className="rs-subhead">{t('book.selectTime')}</h4>
        <div className="rs-times">
          {TIME_SLOTS.map((slotText) => (
            <button
              key={slotText}
              type="button"
              disabled={isUnavailable(slotText)}
              className={`rs-time ${selTime === slotText ? 'sel' : ''}`}
              onClick={() => pickTime(slotText)}
            >
              {slotText}
            </button>
          ))}
        </div>

        {err && <div className="rs-err">{err}</div>}

        <div className="rs-legend">
          <span><i className="dot sel" /> {t('book.legendSelected')}</span>
          <span><i className="dot av" /> {t('book.legendAvailable')}</span>
          <span><i className="dot full" /> {t('book.legendFull')}</span>
        </div>

        <button type="button" className="rs-btn rs-btn-primary rs-mt" onClick={confirm}>
          {t('book.confirmDateTime')}
        </button>
      </div>
    </div>
  );
}

/* ---------- Reschedule Appointment pop-up (Figma) ---------- */
function RescheduleModal({ appt, tr, onClose, onConfirm }) {
  const { t, lang } = useLanguage();
  const locale = localeOf(lang);
  const [slot, setSlot] = useState(null); // { date, time }
  const [showPicker, setShowPicker] = useState(false);
  const [err, setErr] = useState('');

  // Esc closes this pop-up (the picker handles its own Esc while it is open)
  useEffect(() => {
    if (showPicker) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, showPicker]);

  function submit() {
    if (!slot) {
      setErr(tr('hist.rsErr', 'Please select a new date and time.'));
      return;
    }
    onConfirm(appt, slot.date, slot.time);
  }

  return (
    <>
      <div className="hist-overlay" onClick={onClose}>
        <div
          className="hist-modal rs-modal"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="rs-title">{tr('hist.rsTitle', 'Reschedule Appointment')}</h3>
          <p className="rs-sub">{tr('hist.rsSub', 'Choose a new date and time for this appointment.')}</p>

          <div className="rs-box">
            <div className="rs-row"><span>{t('book.rowRef')}</span><strong>{appt.ref}</strong></div>
            <div className="rs-row"><span>{t('book.rowPurpose')}</span><strong>{tPurpose(t, appt.purpose)}</strong></div>
            <div className="rs-row">
              <span>{tr('hist.rsCurrent', 'Current schedule')}</span>
              <strong>{tDate(lang, appt.date)} · {appt.time}</strong>
            </div>
          </div>

          <label className="rs-label" htmlFor="rs-new">
            {tr('hist.rsNew', 'New date & time')}<span className="req">*</span>
          </label>
          <button
            id="rs-new"
            type="button"
            className={`rs-field ${slot ? '' : 'placeholder'} ${err ? 'error' : ''}`}
            onClick={() => setShowPicker(true)}
          >
            <span>
              {slot
                ? t('book.dateAt', { date: longDate(slot.date, locale), time: slot.time })
                : tr('hist.rsPlaceholder', 'Select new date and time')}
            </span>
            <Icon name="calendar" size={16} />
          </button>
          {err && <div className="rs-err">{err}</div>}

          <p className="rs-note">
            {tr('hist.rsNote', 'The appointment returns to Pending until the infirmary confirms the new schedule.')}
          </p>

          <button type="button" className="rs-btn rs-btn-outline" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="button" className="rs-btn rs-btn-primary" onClick={submit}>
            {tr('hist.rsConfirm', 'Confirm Reschedule')}
          </button>
        </div>
      </div>

      {showPicker && (
        <RescheduleSheet
          initial={slot}
          tr={tr}
          onClose={() => setShowPicker(false)}
          onConfirm={(date, time) => {
            setSlot({ date, time });
            setErr('');
            setShowPicker(false);
          }}
        />
      )}
    </>
  );
}

export default function PatientHistory() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState(() => getAppointments());
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null); // appointment shown in View modal
  const [toCancel, setToCancel] = useState(null); // appointment in Cancel confirmation
  const [toReschedule, setToReschedule] = useState(null); // appointment in Reschedule pop-up
  const [toast, setToast] = useState(''); // the message text

  // Uses the translation if it exists, otherwise the English text given here.
  // (Add these keys to patientTranslations.js later to translate them.)
  const tr = (key, fallback) => {
    const value = t(key);
    return value !== key ? value : fallback;
  };

  // Hide the green message after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const inTab = appointments.filter(
    (a) => tab === 'All' || a.status.toLowerCase() === tab.toLowerCase()
  );
  const q = search.trim().toLowerCase();
  const list = inTab
    .filter((a) => !q || [a.purpose, tPurpose(t, a.purpose), a.date, tDate(lang, a.date), a.ref]
      .some((f) => String(f).toLowerCase().includes(q)))
    .sort((a, b) => toTime(b) - toTime(a));

  function confirmCancel() {
    const updated = appointments.map((a) =>
      a.id === toCancel.id ? { ...a, status: 'Cancelled' } : a
    );
    setAppointments(updated);
    saveAppointments(updated); // saved, so the dashboard updates too
    setToast(t('hist.toastCancelled'));
    setSelected(null);
    setToCancel(null);
  }

  // New date + time are saved and the appointment goes back to Pending
  function confirmReschedule(appt, date, time) {
    const updated = appointments.map((a) =>
      a.id === appt.id ? { ...a, date: formatDate(date), time, status: 'Pending' } : a
    );
    setAppointments(updated);
    saveAppointments(updated); // saved, so the dashboard updates too
    setToast(tr('hist.toastRescheduled', 'Appointment rescheduled.'));
    setToReschedule(null);
  }

  function clearSearch() {
    setSearch('');
    setTab('All');
  }

  const tabLabel = (name) => (name === 'All' ? t('hist.tabAll') : tStatus(t, name));

  // Screen: no appointments at all
  if (appointments.length === 0) {
    return (
      <>
        {styles}
        <div className="page hist-page">
          <h2>{t('hist.title')}</h2>
          <p className="hist-sub">{t('hist.sub')}</p>
          <div className="empty hist-empty">
            <div className="empty-icon">🔍</div>
            <strong>{t('hist.emptyTitle')}</strong>
            <p className="muted-small">{t('hist.emptyText')}</p>
            <button className="btn btn-primary hist-block" onClick={() => navigate('/patient/book')}>
              {t('hist.bookNow')}
            </button>
            <button className="btn btn-outline hist-block" onClick={() => navigate('/patient/dashboard')}>
              {t('hist.backDash')}
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {styles}
      <div className="page hist-page">
        <h2>{t('hist.title')}</h2>
        <p className="hist-sub">{t('hist.sub')}</p>

        <div className="hist-searchbox">
          <SearchIcon />
          <input
            className="hist-search-input"
            type="search"
            placeholder={t('hist.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="tabs">
          {TABS.map((name) => (
            <button
              key={name}
              className={tab === name ? 'tab active' : 'tab'}
              onClick={() => setTab(name)}
            >
              {tabLabel(name)}
            </button>
          ))}
        </div>

        {toast && <div className="hist-toast" role="status">✓ {toast}</div>}

        {list.length === 0 ? (
          // Screen: search or tab has no match
          <div className="empty hist-empty">
            <div className="empty-icon">🔍</div>
            <strong>{t('hist.noneTitle')}</strong>
            <p className="muted-small">{t('hist.noneText')}</p>
            <button className="btn btn-primary hist-block" onClick={clearSearch}>{t('hist.clearSearch')}</button>
          </div>
        ) : (
          <div className="hist-list">
            {list.map((a) => (
              <div key={a.id} className="hist-item">
                <div className="hist-main">
                  <span className="hist-ref">{a.ref}</span>
                  <strong className="hist-purpose">{tPurpose(t, a.purpose)}</strong>
                </div>

                <div className="hist-meta">
                  <span className="hist-when">
                    <Icon name="calendar" size={14} />
                    {tDate(lang, a.date)} | {a.time}
                  </span>
                  <StatusBadge status={a.status} />
                </div>

                <div className="hist-btns">
                  <button className="btn btn-outline" onClick={() => setSelected(a)}>{t('hist.view')}</button>
                  {canCancel(a) && (
                    <>
                      <button className="btn btn-outline" onClick={() => setToReschedule(a)}>
                        {tr('hist.reschedule', 'Reschedule')}
                      </button>
                      <button className="btn btn-outline" onClick={() => setToCancel(a)}>{t('hist.cancel')}</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {selected && (
          <DetailsModal
            appt={selected}
            onClose={() => setSelected(null)}
            onCancel={() => setToCancel(selected)}
            onBook={() => navigate('/patient/book')}
          />
        )}

        {toCancel && (
          <CancelModal appt={toCancel} onKeep={() => setToCancel(null)} onConfirm={confirmCancel} />
        )}

        {toReschedule && (
          <RescheduleModal
            appt={toReschedule}
            tr={tr}
            onClose={() => setToReschedule(null)}
            onConfirm={confirmReschedule}
          />
        )}
      </div>
    </>
  );
}