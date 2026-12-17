import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import {
  TIME_SLOTS, LOCATION, getAppointments, saveAppointments,
  formatDate, takenSlots, nextRef, toTime,
} from '../data/appointmentStore';
import { useLanguage } from '../i18n/LanguageContext';
import { localeOf, tStatus, tPurpose, tDate } from '../i18n/helpers';
import { saveFile } from '../data/fileStore';

/* These values are what gets SAVED, so they stay in English.
   The text shown on screen is translated (see "purpose.*" and "service.*"). */
const purposes = [
  'Dental Service',
  'Medical Consultation',
  'Follow-up Check-up',
  'Freshman Health Examination',
  'Pre-employment Medical Clearance',
  'Other',
];
const DENTAL_SERVICES = [
  'Simple Tooth Extraction',
  'Mild Oral Prophylaxis',
  'Simple Oral Restoration (Dental Filling)',
];

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/* ---------- helpers ---------- */
function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function toMinutes(t) {
  const [hm, ap] = t.split(' ');
  let [h, m] = hm.split(':').map(Number);
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}
function longDate(d, locale) {
  return d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
// The page scrolls inside .ps-main on desktop and in the window on mobile
function scrollToTop() {
  document.querySelector('.ps-main')?.scrollTo?.({ top: 0, behavior: 'smooth' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- small inline icons ---------- */
function Svg({ children, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const UploadIcon = ({ size }) => (
  <Svg size={size}><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M4 20h16" /></Svg>
);
const FileIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h6" />
  </Svg>
);
const InfoIcon = ({ size }) => (
  <Svg size={size}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></Svg>
);
const CheckIcon = ({ size }) => (
  <Svg size={size}><polyline points="20 6 9 17 4 12" /></Svg>
);
const PencilIcon = ({ size }) => (
  <Svg size={size}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Svg>
);

/* ---------- dropdown (matches the Figma list style) ---------- */
function Select({ id, placeholder, options, value, onChange, error, header, emptyText, displayText, childValue }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(null); // the option whose side menu is open
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function onDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === value);

  return (
    <div className="ba-select" ref={ref}>
      <button
        id={id}
        type="button"
        className={`ba-input ba-select-btn ${open ? 'open' : ''} ${error ? 'error' : ''} ${current ? '' : 'placeholder'}`}
        onClick={() => { setOpen((o) => !o); setSub(null); }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{current ? displayText || current.display || current.label : placeholder}</span>
        <span className={`ba-chev ${open ? 'up' : ''}`}><Icon name="chevronDown" size={16} /></span>
      </button>

      {open && (
        <div className={`ba-menu ${options.some((o) => o.children) ? 'has-sub' : ''}`} role="listbox">
          {header && (
            <div className="ba-menu-head">
              <strong>{header.title}</strong>
              {header.sub && <small>{header.sub}</small>}
            </div>
          )}
          {options.length === 0 && <div className="ba-menu-empty">{emptyText || t('book.noOptions')}</div>}
          {options.map((o) =>
            o.children ? (
              <div key={o.value} className="ba-subwrap">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={sub === o.value}
                  className={`ba-opt ba-opt-parent ${sub === o.value || value === o.value ? 'selected' : ''}`}
                  onMouseEnter={() => setSub(o.value)}
                  onClick={() => setSub(o.value)}
                >
                  <span>{o.label}</span>
                  <Icon name="chevronDown" size={14} />
                </button>

                {sub === o.value && (
                  <div className="ba-subbox" role="menu">
                    <div className="ba-subtitle">{o.subTitle}</div>
                    {o.children.map((c) => (
                      <button
                        key={c}
                        type="button"
                        role="menuitem"
                        className={`ba-opt ${value === o.value && childValue === c ? 'selected' : ''}`}
                        onClick={() => {
                          onChange(o.value, c);
                          setOpen(false);
                          setSub(null);
                        }}
                      >
                        {o.childLabel ? o.childLabel(c) : c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={value === o.value}
                className={`ba-opt ${value === o.value ? 'selected' : ''}`}
                onMouseEnter={() => setSub(null)}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              >
                {o.label}
                {o.sub && <small>{o.sub}</small>}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- "Select date & time" pop-up ---------- */
function DateTimeSheet({ initial, onConfirm, onClose }) {
  const { t, lang } = useLanguage();
  const locale = localeOf(lang);
  const today = startOfDay(new Date());
  const startDate = initial?.date || today;
  const [view, setView] = useState(new Date(startDate.getFullYear(), startDate.getMonth(), 1));
  const [selDate, setSelDate] = useState(initial?.date || null);
  const [selTime, setSelTime] = useState(initial?.time || '');
  const [err, setErr] = useState(''); // a translation key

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
    taken.includes(slotText) || (selDate && sameDay(selDate, today) && toMinutes(slotText) <= nowMin);

  function pickDate(d) {
    setSelDate(d);
    setSelTime('');
    setErr('');
  }
  function pickTime(slotText) {
    if (!selDate) {
      setErr('book.errSelectDateFirst');
      return;
    }
    setSelTime(slotText);
    setErr('');
  }
  function confirm() {
    if (!selDate) return setErr('book.errSelectDate');
    if (!selTime) return setErr('book.errSelectTime');
    return onConfirm(selDate, selTime);
  }

  return (
    <div className="ba-backdrop" onClick={onClose}>
      <div className="ba-sheet" role="dialog" aria-modal="true" aria-label={t('book.sheetTitle')} onClick={(e) => e.stopPropagation()}>
        <div className="ba-handle" />
        <div className="ba-sheet-head">
          <h3 className="ba-sheet-title">{t('book.sheetTitle')}</h3>
          <button type="button" className="ba-x" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>

        <div className="ba-sheet-body">
          {/* Left: calendar */}
          <div className="ba-cal">
            <div className="ba-month">
              <button type="button" disabled={!canPrev} onClick={() => setView(new Date(y, m - 1, 1))} aria-label={t('book.prevMonth')}>‹</button>
              <strong>{view.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</strong>
              <button type="button" disabled={!canNext} onClick={() => setView(new Date(y, m + 1, 1))} aria-label={t('book.nextMonth')}>›</button>
            </div>

            <div className="ba-grid">
              {t('book.weekdays').split(',').map((w, i) => (
                <div key={i} className="ba-wd">{w}</div>
              ))}
              {cells.map((d, i) =>
                d === null ? (
                  <div key={i} />
                ) : (
                  <button
                    key={i}
                    type="button"
                    disabled={isDisabled(d)}
                    className={`ba-day ${selDate && sameDay(selDate, d) ? 'sel' : ''}`}
                    onClick={() => pickDate(d)}
                  >
                    {d.getDate()}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Right: time slots */}
          <div className="ba-timecol">
            <h4 className="ba-sub">{t('book.selectTime')}</h4>
            <div className="ba-times">
              {TIME_SLOTS.map((slotText) => (
                <button
                  key={slotText}
                  type="button"
                  disabled={isUnavailable(slotText)}
                  className={`ba-time ${selTime === slotText ? 'sel' : ''}`}
                  onClick={() => pickTime(slotText)}
                >
                  {slotText}
                </button>
              ))}
            </div>

            {err && <div className="ba-err">{t(err)}</div>}

            <div className="ba-legend">
              <span><i className="dot sel" /> {t('book.legendSelected')}</span>
              <span><i className="dot av" /> {t('book.legendAvailable')}</span>
              <span><i className="dot full" /> {t('book.legendFull')}</span>
            </div>
          </div>
        </div>

        <button type="button" className="ba-btn ba-btn-primary ba-mt" onClick={confirm}>
          {t('book.confirmDateTime')}
        </button>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function BookAppointment() {
  const { t, lang } = useLanguage();
  const locale = localeOf(lang);
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState('');
  const [dentalService, setDentalService] = useState('');
  const [specifyPurpose, setSpecifyPurpose] = useState('');
  const [previousVisit, setPreviousVisit] = useState('');
  const [notes, setNotes] = useState('');
  const [slot, setSlot] = useState(null);
  const [file, setFile] = useState(null);
  const [uploadErr, setUploadErr] = useState(''); // a translation key
  const [errors, setErrors] = useState({}); // values are translation keys
  const [banner, setBanner] = useState(''); // a translation key
  const [showSheet, setShowSheet] = useState(false);
  const [booked, setBooked] = useState(null);
  const fileRef = useRef(null);
  const doneBtnRef = useRef(null);

  // Dental Service has a side menu; the others are picked directly
  const purposeOptions = purposes.map((p) =>
    p === 'Dental Service'
      ? {
          value: p,
          label: t(`purpose.${p}`),
          subTitle: t('book.dentalSub'),
          children: DENTAL_SERVICES,
          childLabel: (c) => t(`service.${c}`),
        }
      : { value: p, label: t(`purpose.${p}`) }
  );

  // Completed visits for the "Previous Visit" dropdown, newest first.
  // The value stays in English (it is saved); the text shown is translated.
  const completedVisits = getAppointments()
    .filter((a) => String(a.status).toLowerCase() === 'completed')
    .sort((a, b) => toTime(b) - toTime(a))
    .map((a) => ({
      value: `${a.date} - ${a.purpose}`,
      label: tDate(lang, a.date),
      sub: tPurpose(t, a.purpose),
      display: `${tDate(lang, a.date)} - ${tPurpose(t, a.purpose)}`,
    }));

  useEffect(() => {
    if (booked) doneBtnRef.current?.focus();
  }, [booked]);

  function handleFile(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!ALLOWED_TYPES.includes(f.type)) {
      setUploadErr('book.errFileType');
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setUploadErr('book.errFileSize');
      return;
    }
    setUploadErr('');
    setFile({ name: f.name, size: f.size, type: f.type, raw: f });
  }

  // Opens the picked file in a new tab so the patient can double-check it before booking
  function viewSelectedFile() {
    if (!file?.raw) return;
    const url = URL.createObjectURL(file.raw);
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function handleConfirmBooking() {
    const e = {};
    if (!purpose) e.purpose = 'book.errPurpose';
    if (purpose === 'Other' && !specifyPurpose.trim()) e.specify = 'book.errSpecify';
    if (purpose === 'Follow-up Check-up' && !previousVisit) e.previous = 'book.errPrevious';
    if (!slot) e.slot = 'book.errSlot';

    if (Object.keys(e).length > 0) {
      setErrors(e);
      setBanner('book.bannerRequired');
      scrollToTop();
      return;
    }

    const dateStr = formatDate(slot.date);
    if (takenSlots(dateStr).includes(slot.time)) {
      setErrors({ slot: 'book.errPickAnother' });
      setBanner('book.bannerTaken');
      scrollToTop();
      return;
    }

    // Keep the real file in the browser (IndexedDB) so staff can open it later
    let labMeta = null;
    if (file) {
      labMeta = { name: file.name, size: file.size, type: file.type, uploadedAt: new Date().toISOString() };
      const key = `lab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        await saveFile(key, file.raw);
        labMeta.key = key;
      } catch {
        // The file could not be stored. Staff will still see its name and size.
      }
    }

    const list = getAppointments();
    const appt = {
      id: Date.now(),
      ref: nextRef(list),
      purpose:
        purpose === 'Other'
          ? specifyPurpose.trim()
          : purpose === 'Dental Service'
          ? `Dental Service - ${dentalService}`
          : purpose,
      service: purpose === 'Dental Service' ? dentalService : '',
      previousVisit: purpose === 'Follow-up Check-up' ? previousVisit : '',
      notes: notes.trim(),
      labFile: labMeta, // name, size, type and the key of the saved file
      date: dateStr,
      time: slot.time,
      status: 'Pending',
      location: LOCATION,
    };
    saveAppointments([appt, ...list]);
    setBanner('');
    // keep the real date so the pop-up can show it in whichever language is selected
    setBooked({ ...appt, dateObj: slot.date });
  }

  const styles = (
    <style>{`
      /* ===== Book Appointment (Figma) ===== */
      .ps-main .page.ba-page .ba-title {
        font-size: 28px; line-height: 1.2; font-weight: 700; color: #174c3c; margin: 0 0 4px;
      }
      .ps-main .page.ba-page .ba-sub-text {
        font-size: 13px; line-height: 1.4; color: #6b7a73; margin: 0 0 20px;
      }
      .ba-alert {
        margin: 0 0 16px; padding: 10px 14px; border-radius: 10px;
        background: #fdecea; border: 1px solid #f1b9b3; color: #d93a2b; font-size: 13px;
      }
      .ba-layout {
        display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
        gap: 20px; align-items: start;
      }
      .ba-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }

      .ba-box {
        background: #fff; border: 1px solid #dfe8e3; border-radius: 14px;
        padding: 18px 20px; box-shadow: 0 1px 3px rgba(23, 76, 60, 0.04);
      }
      .ba-field + .ba-field { margin-top: 14px; }
      .ba-label {
        display: flex; align-items: center; gap: 8px; margin: 0 0 8px;
        font-size: 13px; font-weight: 700; color: #26332e;
      }
      .ba-label svg { color: #3c4a44; flex-shrink: 0; }
      .ba-label .req { color: #d93a2b; margin-left: -4px; }
      .ba-label .opt { font-size: 11px; font-weight: 400; color: #6b7a73; }

      .ba-page .ba-input {
        width: 100%; padding: 10px 12px; border: 1px solid #d5dfda; border-radius: 8px;
        background: #fff; color: #26332e; font: inherit; font-size: 13px; outline: none;
      }
      .ba-page .ba-input::placeholder { color: #9aa8a1; }
      .ba-page .ba-input:focus,
      .ba-page .ba-input.open { border-color: #256b55; box-shadow: 0 0 0 3px rgba(37, 107, 85, 0.12); }
      .ba-page .ba-input.error { border-color: #d93a2b; background: #fdf3f1; }
      .ba-err { margin-top: 6px; font-size: 12px; color: #d93a2b; }

      .ba-select { position: relative; }
      .ba-select-btn, .ba-datebtn {
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
        text-align: left; cursor: pointer;
      }
      .ba-select-btn.placeholder, .ba-datebtn.placeholder { color: #8a9a92; }
      .ba-chev { display: flex; color: #3c4a44; transition: transform 0.15s ease; }
      .ba-chev.up { transform: rotate(180deg); }
      .ba-datebtn svg { color: #3c4a44; flex-shrink: 0; }

      .ba-menu {
        position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 60;
        background: #fff; border: 1px solid #dfe8e3; border-radius: 10px; padding: 6px;
        max-height: 280px; overflow-y: auto; box-shadow: 0 10px 24px rgba(23, 76, 60, 0.14);
      }
      .ba-menu-head { padding: 8px 10px 8px; }
      .ba-menu-head strong { display: block; font-size: 13px; color: #26332e; }
      .ba-menu-head small { display: block; font-size: 11px; color: #6b7a73; margin-top: 2px; }
      .ba-menu-empty { padding: 12px; font-size: 12px; color: #6b7a73; }
      .ba-opt {
        display: block; width: 100%; text-align: left; padding: 10px 12px; margin-bottom: 2px;
        border: 1px solid transparent; border-radius: 8px; background: none;
        font: inherit; font-size: 12px; color: #26332e; cursor: pointer;
      }
      .ba-opt small { display: block; margin-top: 2px; font-size: 10px; color: #6b7a73; }
      .ba-opt:hover { background: #eef5f1; }
      .ba-opt.selected { background: #dcebe4; border-color: #256b55; font-weight: 600; }

      /* Dental Service side menu */
      .ba-subwrap { position: relative; }
      .ba-opt-parent { display: flex; justify-content: space-between; align-items: center; }
      .ba-opt-parent svg { transform: rotate(-90deg); }
      .ba-menu.has-sub { overflow: visible; max-height: none; }
      .ba-subbox {
        position: absolute; top: -6px; left: calc(100% + 14px); width: 280px; z-index: 70;
        background: #fff; border: 1px solid #dfe8e3; border-radius: 10px; padding: 6px;
        box-shadow: 0 10px 24px rgba(23, 76, 60, 0.18);
      }
      .ba-subtitle {
        padding: 6px 10px 4px; font-size: 10px; font-weight: 700;
        letter-spacing: 0.05em; text-transform: uppercase; color: #6b7a73;
      }

      .ba-textwrap { position: relative; }
      .ba-page textarea.ba-input { min-height: 104px; resize: none; padding-bottom: 28px; }
      .ba-count { position: absolute; right: 10px; bottom: 8px; font-size: 10px; color: #8a9a92; }

      /* Upload */
      .ba-drop {
        display: block; width: 100%; padding: 18px 12px; border: 1.5px dashed #9fc2b3;
        border-radius: 10px; background: #f1f8f4; text-align: center; cursor: pointer;
        font: inherit; font-size: 10px; color: #6b7a73;
      }
      .ba-drop:hover { background: #e8f3ed; }
      .ba-drop-ic {
        width: 32px; height: 32px; margin: 0 auto 8px; border-radius: 50%;
        background: #d6e6e0; color: #256b55; display: flex; align-items: center; justify-content: center;
      }
      .ba-drop strong { display: block; margin-bottom: 2px; font-size: 12px; color: #256b55; }
      .ba-file {
        display: flex; align-items: center; gap: 10px; padding: 10px 12px;
        border: 1px solid #dfe8e3; border-radius: 10px; background: #fff;
      }
      .ba-file-ic {
        width: 32px; height: 32px; border-radius: 8px; background: #d6e6e0; color: #256b55;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .ba-file-text { flex: 1; min-width: 0; }
      .ba-file-text strong {
        display: block; font-size: 12px; color: #26332e;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .ba-file-text small { font-size: 10px; color: #6b7a73; }
      .ba-file-view {
        padding: 5px 12px; border-radius: 8px; border: 1.5px solid #174c3c;
        background: #eef6f1; color: #174c3c; font: inherit; font-size: 11px;
        font-weight: 600; cursor: pointer; white-space: nowrap; flex-shrink: 0;
      }
      .ba-file-view:hover { background: #dcebe4; }
      .ba-file-x {
        background: none; border: none; color: #6b7a73; font-size: 20px; line-height: 1;
        cursor: pointer; padding: 2px 6px; border-radius: 6px;
      }
      .ba-file-x:hover { background: #eef3f0; color: #26332e; }

      .ba-note {
        display: flex; gap: 10px; align-items: flex-start; padding: 12px 14px;
        background: #e3efe9; border-radius: 10px; font-size: 11px; line-height: 1.5; color: #3c4a44;
      }
      .ba-note svg { color: #174c3c; flex-shrink: 0; margin-top: 1px; }

      /* Buttons */
      .ba-actions { display: flex; flex-direction: column; gap: 10px; }
      .ba-btn {
        display: flex; align-items: center; justify-content: center; gap: 8px;
        width: 100%; padding: 11px 16px; border-radius: 10px; border: 1.5px solid #174c3c;
        font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
        transition: background 0.15s ease;
      }
      .ba-btn:focus-visible { outline: 2px solid #256b55; outline-offset: 2px; }
      .ba-btn-primary { background: #174c3c; color: #fff; }
      .ba-btn-primary:hover { background: #1d5a45; }
      .ba-btn-outline { background: #fff; color: #174c3c; }
      .ba-btn-outline:hover { background: #eef5f1; }
      .ba-mt { margin-top: 14px; }

      /* Date & time pop-up */
      .ba-backdrop { position: fixed; inset: 0; background: rgba(15, 40, 32, 0.55); z-index: 250; }
      .ba-sheet {
        position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
        width: 100%; max-width: 430px; max-height: 92vh; overflow-y: auto;
        background: #fff; border-radius: 20px 20px 0 0; padding: 10px 18px 20px;
      }
      .ba-handle { width: 40px; height: 4px; background: #d4dcd8; border-radius: 4px; margin: 0 auto 10px; }
      .ba-sheet-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
      .ba-sheet-title { font-size: 15px; font-weight: 700; margin: 0; color: #26332e; }
      .ba-x { background: none; border: none; font-size: 22px; line-height: 1; color: #6b7a73; cursor: pointer; padding: 0 4px; }
      .ba-month { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 13px; color: #26332e; }
      .ba-month button { background: none; border: none; font-size: 20px; cursor: pointer; color: #26332e; padding: 0 8px; }
      .ba-month button:disabled { color: #c3cdc8; cursor: default; }
      .ba-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
      .ba-wd { text-align: center; font-size: 11px; color: #6b7a73; padding: 4px 0; }
      .ba-day {
        height: 34px; border-radius: 8px; border: 1px solid #dfe8e3; background: #fff;
        font: inherit; font-size: 12px; color: #26332e; cursor: pointer;
      }
      .ba-day:hover:not(:disabled):not(.sel) { background: #eef5f1; }
      .ba-day:disabled { background: #eef3f0; border-color: #eef3f0; color: #b5c0ba; cursor: default; }
      .ba-day.sel { background: #174c3c; border-color: #174c3c; color: #fff; font-weight: 700; }
      .ba-sub { font-size: 13px; font-weight: 700; margin: 16px 0 8px; color: #26332e; }
      .ba-times { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .ba-time {
        padding: 9px 0; border-radius: 8px; border: 1px solid #dfe8e3; background: #fff;
        font: inherit; font-size: 12px; color: #26332e; cursor: pointer;
      }
      .ba-time:hover:not(:disabled):not(.sel) { background: #eef5f1; }
      .ba-time:disabled { background: #eef3f0; border-color: #eef3f0; color: #b5c0ba; cursor: default; }
      .ba-time.sel { background: #174c3c; border-color: #174c3c; color: #fff; font-weight: 700; }
      .ba-legend { display: flex; gap: 14px; margin-top: 12px; font-size: 11px; color: #6b7a73; }
      .ba-legend .dot { display: inline-block; width: 10px; height: 10px; margin-right: 4px; border-radius: 2px; border: 1px solid #dfe8e3; }
      .ba-legend .dot.sel { background: #174c3c; border-color: #174c3c; }
      .ba-legend .dot.av { background: #fff; }
      .ba-legend .dot.full { background: #eef3f0; border-color: #eef3f0; }

      /* "Appointment Booked" pop-up (Figma card) */
      .ba-overlay {
        position: fixed; inset: 0; z-index: 300; padding: 20px; overflow-y: auto;
        background: rgba(15, 40, 32, 0.55);
        display: flex; align-items: center; justify-content: center;
      }
      .ba-done {
        width: 100%; max-width: 500px; max-height: 100%; overflow-y: auto;
        background: #fff; border-radius: 24px; padding: 32px 32px 26px; text-align: center;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
      }
      .ba-check {
        width: 52px; height: 52px; margin: 0 auto 14px; border-radius: 50%;
        background: #256b55; color: #fff; display: flex; align-items: center; justify-content: center;
      }
      .ba-done h2 { margin: 0 0 6px; font-size: 26px; font-weight: 700; color: #256b55; }
      .ba-done-sub { margin: 0; font-size: 13px; color: #6b7a73; }
      .ba-divider { height: 1px; background: #e8eeea; margin: 20px 0 6px; }
      .ba-details { margin-bottom: 18px; padding: 0; text-align: left; border: 0; }
      .ba-row {
        display: flex; justify-content: space-between; align-items: center; gap: 12px;
        padding: 10px 0; font-size: 13px; border-bottom: 0;
      }
      .ba-row > span { color: #6b7a73; }
      .ba-row > strong { text-align: right; color: #26332e; font-weight: 700; }
      .ba-status {
        display: inline-flex; align-items: center; padding: 4px 12px; border-radius: 999px;
        background: #d6e6e0; color: #174c3c; font-size: 11px; font-weight: 700;
      }
      .ba-gap { margin-top: 10px; }
      .ba-done-note { margin: 14px 0 0; font-size: 11px; color: #6b7a73; }

      @media (max-width: 900px) {
        .ba-layout { grid-template-columns: 1fr; }
      }

      /* Date & time becomes a centered, two-column pop-up on laptop/desktop (like the Figma) */
      @media (min-width: 769px) {
        .ba-backdrop { display: flex; align-items: center; justify-content: center; padding: 20px; }
        .ba-sheet {
          position: static; transform: none; bottom: auto; left: auto;
          width: 100%; max-width: 760px; max-height: 90vh;
          border-radius: 18px; padding: 26px 28px 26px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
        }
        .ba-handle { display: none; }
        .ba-sheet-head { margin-bottom: 16px; }
        .ba-sheet-title { font-size: 17px; }

        .ba-sheet-body { display: grid; grid-template-columns: 320px minmax(0, 1fr); align-items: start; }
        .ba-cal { padding-right: 28px; }
        .ba-timecol { padding-left: 28px; border-left: 1px solid #e8eeea; }

        .ba-month { justify-content: space-between; margin-bottom: 10px; font-size: 13px; }
        .ba-day { height: 36px; }
        .ba-sub { margin: 4px 0 12px; font-size: 13px; }
        .ba-times { gap: 10px 8px; }
        .ba-time { font-size: 11.5px; padding: 10px 0; }
        .ba-legend { margin-top: 16px; }
        .ba-sheet > .ba-mt { margin-top: 22px; padding: 14px 16px; }
      }

      @media (max-width: 768px) {
        .ps-main .page.ba-page .ba-title { font-size: 24px; }
        .ba-box { padding: 16px; }
      }

      /* Not enough room on the right: open the choices underneath instead */
      @media (max-width: 1100px) {
        .ba-subbox {
          position: static; width: auto; margin: 2px 0 6px 12px;
          border: 0; border-left: 2px solid #dfe8e3; border-radius: 0; box-shadow: none;
        }
      }
    `}</style>
  );

  return (
    <>
      {styles}

      <div className="page page-wide ba-page">
        <h1 className="ba-title">{t('book.title')}</h1>
        <p className="ba-sub-text">{t('book.subtitle')}</p>

        {banner && <div className="ba-alert" role="alert">{t(banner)}</div>}

        <div className="ba-layout">
          {/* ===== Left column ===== */}
          <div className="ba-col">
            {/* Purpose of Visit */}
            <section className="ba-box">
              <div className="ba-field">
                <label className="ba-label" htmlFor="ba-purpose">
                  <Icon name="heartPulse" size={16} />
                  {t('book.purposeLabel')} <span className="req">*</span>
                </label>
                <Select
                  id="ba-purpose"
                  placeholder={t('book.purposePlaceholder')}
                  options={purposeOptions}
                  value={purpose}
                  displayText={
                    purpose === 'Dental Service'
                      ? `${t('purpose.Dental Service')} - ${t(`service.${dentalService}`)}`
                      : ''
                  }
                  childValue={dentalService}
                  onChange={(v, child) => {
                    setPurpose(v);
                    setDentalService(child || '');
                    setSpecifyPurpose('');
                    setPreviousVisit('');
                    setErrors((x) => ({ ...x, purpose: '', specify: '', previous: '' }));
                  }}
                  error={errors.purpose}
                />
                {errors.purpose && <div className="ba-err">{t(errors.purpose)}</div>}
              </div>

              {purpose === 'Follow-up Check-up' && (
                <div className="ba-field">
                  <label className="ba-label" htmlFor="ba-previous">
                    <PencilIcon size={16} />
                    {t('book.previousLabel')} <span className="req">*</span>
                  </label>
                  <Select
                    id="ba-previous"
                    placeholder={t('book.previousPlaceholder')}
                    options={completedVisits}
                    value={previousVisit}
                    header={{ title: t('book.previousHeader'), sub: t('book.previousHeaderSub') }}
                    emptyText={t('book.noCompleted')}
                    onChange={(v) => {
                      setPreviousVisit(v);
                      setErrors((x) => ({ ...x, previous: '' }));
                    }}
                    error={errors.previous}
                  />
                  {errors.previous && <div className="ba-err">{t(errors.previous)}</div>}
                </div>
              )}

              {purpose === 'Other' && (
                <div className="ba-field">
                  <label className="ba-label" htmlFor="ba-specify">
                    <PencilIcon size={16} />
                    {t('book.specifyLabel')} <span className="req">*</span>
                  </label>
                  <input
                    id="ba-specify"
                    className={`ba-input ${errors.specify ? 'error' : ''}`}
                    placeholder={t('book.specifyPlaceholder')}
                    value={specifyPurpose}
                    onChange={(e) => {
                      setSpecifyPurpose(e.target.value);
                      setErrors((x) => ({ ...x, specify: '' }));
                    }}
                  />
                  {errors.specify && <div className="ba-err">{t(errors.specify)}</div>}
                </div>
              )}
            </section>

            {/* Date & Time */}
            <section className="ba-box">
              <label className="ba-label" htmlFor="ba-date">
                <Icon name="calendar" size={16} />
                {t('book.dateTimeLabel')} <span className="req">*</span>
              </label>
              <button
                id="ba-date"
                type="button"
                className={`ba-input ba-datebtn ${errors.slot ? 'error' : ''} ${slot ? '' : 'placeholder'}`}
                onClick={() => setShowSheet(true)}
              >
                <span>
                  {slot
                    ? t('book.dateAt', { date: longDate(slot.date, locale), time: slot.time })
                    : t('book.dateTimePlaceholder')}
                </span>
                <Icon name="calendar" size={16} />
              </button>
              {errors.slot && <div className="ba-err">{t(errors.slot)}</div>}
            </section>

            {/* Reason for Visit / Symptoms */}
            <section className="ba-box">
              <label className="ba-label" htmlFor="ba-notes">
                <FileIcon size={16} />
                {t('book.reasonLabel')} <span className="opt">{t('common.optional')}</span>
              </label>
              <div className="ba-textwrap">
                <textarea
                  id="ba-notes"
                  className="ba-input"
                  placeholder={t('book.reasonPlaceholder')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                />
                <span className="ba-count">{notes.length}/500</span>
              </div>
            </section>
          </div>

          {/* ===== Right column ===== */}
          <div className="ba-col">
            <section className="ba-box">
              <div className="ba-label">
                <UploadIcon size={16} />
                {t('book.uploadLabel')} <span className="opt">{t('common.optional')}</span>
              </div>

              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={handleFile}
                hidden
              />

              {file ? (
                <div className="ba-file">
                  <span className="ba-file-ic"><FileIcon size={16} /></span>
                  <div className="ba-file-text">
                    <strong>{file.name}</strong>
                    <small>{fmtSize(file.size)}</small>
                  </div>
                  <button type="button" className="ba-file-view" onClick={viewSelectedFile}>
                    {t('dn.viewFile')}
                  </button>
                  <button
                    type="button"
                    className="ba-file-x"
                    onClick={() => setFile(null)}
                    aria-label={t('book.removeFile')}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button type="button" className="ba-drop" onClick={() => fileRef.current?.click()}>
                  <span className="ba-drop-ic"><UploadIcon size={16} /></span>
                  <strong>{t('book.uploadClick')}</strong>
                  {t('book.uploadHint')}
                </button>
              )}
              {uploadErr && <div className="ba-err">{t(uploadErr)}</div>}
            </section>

            <div className="ba-note">
              <InfoIcon size={16} />
              <span>{t('book.arriveNote')}</span>
            </div>

            <div className="ba-actions">
              <button type="button" className="ba-btn ba-btn-primary" onClick={handleConfirmBooking}>
                <Icon name="calendarCheck" size={16} />
                {t('book.confirm')}
              </button>
              <button type="button" className="ba-btn ba-btn-outline" onClick={() => navigate('/patient/dashboard')}>
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showSheet && (
        <DateTimeSheet
          initial={slot}
          onClose={() => setShowSheet(false)}
          onConfirm={(date, time) => {
            setSlot({ date, time });
            setErrors((x) => ({ ...x, slot: '' }));
            setBanner('');
            setShowSheet(false);
          }}
        />
      )}

      {/* ===== "Appointment Booked" pop-up ===== */}
      {booked && (
        <div className="ba-overlay">
          <div className="ba-done" role="dialog" aria-modal="true" aria-labelledby="ba-done-title">
            <div className="ba-check"><CheckIcon size={26} /></div>
            <h2 id="ba-done-title">{t('book.doneTitle')}</h2>
            <p className="ba-done-sub">{t('book.doneSub')}</p>

            <div className="ba-divider" />

            <div className="ba-details">
              <div className="ba-row"><span>{t('book.rowRef')}</span><strong>{booked.ref}</strong></div>
              <div className="ba-row"><span>{t('book.rowPurpose')}</span><strong>{tPurpose(t, booked.purpose)}</strong></div>
              <div className="ba-row"><span>{t('book.rowDate')}</span><strong>{longDate(booked.dateObj, locale)}</strong></div>
              <div className="ba-row"><span>{t('book.rowTime')}</span><strong>{booked.time}</strong></div>
              <div className="ba-row"><span>{t('book.rowLocation')}</span><strong>{booked.location}</strong></div>
              <div className="ba-row">
                <span>{t('book.rowStatus')}</span>
                <strong><span className="ba-status">{tStatus(t, booked.status)}</span></strong>
              </div>
            </div>

            <button
              ref={doneBtnRef}
              type="button"
              className="ba-btn ba-btn-primary"
              onClick={() => navigate('/patient/history')}
            >
              {t('book.viewMine')}
            </button>
            <button
              type="button"
              className="ba-btn ba-btn-outline ba-gap"
              onClick={() => navigate('/patient/dashboard')}
            >
              {t('book.backDash')}
            </button>
            <p className="ba-done-note">{t('book.doneNote')}</p>
          </div>
        </div>
      )}
    </>
  );
}