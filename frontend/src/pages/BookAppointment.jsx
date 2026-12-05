import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SheetPicker from '../components/SheetPicker';
import Icon from '../components/Icon';
import {
  TIME_SLOTS, LOCATION, getAppointments, saveAppointments,
  formatDate, takenSlots, nextRef,
} from '../data/appointmentStore';

const purposes = [
  'Medical Consultation',
  'First Aid / Minor Injury',
  'Dental Service',
  'Freshman Health Examination',
  'Pre-employment Medical Clearance',
  'Other',
];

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
function longDate(d) {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

/* ---------- Date & time bottom sheet ---------- */
function DateTimeSheet({ initial, onConfirm, onClose }) {
  const today = startOfDay(new Date());
  const startDate = initial?.date || today;
  const [view, setView] = useState(new Date(startDate.getFullYear(), startDate.getMonth(), 1));
  const [selDate, setSelDate] = useState(initial?.date || null);
  const [selTime, setSelTime] = useState(initial?.time || '');
  const [err, setErr] = useState('');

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
  const isUnavailable = (t) =>
    taken.includes(t) || (selDate && sameDay(selDate, today) && toMinutes(t) <= nowMin);

  function pickDate(d) {
    setSelDate(d);
    setSelTime('');
    setErr('');
  }
  function pickTime(t) {
    if (!selDate) {
      setErr('Please select a date first.');
      return;
    }
    setSelTime(t);
    setErr('');
  }
  function confirm() {
    if (!selDate) return setErr('Please select a date.');
    if (!selTime) return setErr('Please select an available time slot.');
    onConfirm(selDate, selTime);
  }

  return (
    <div className="ba-backdrop" onClick={onClose}>
      <div className="ba-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="ba-handle" />
        <h3 className="ba-sheet-title">Select date &amp; time</h3>

        <div className="ba-month">
          <button type="button" disabled={!canPrev} onClick={() => setView(new Date(y, m - 1, 1))}>‹</button>
          <strong>{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
          <button type="button" disabled={!canNext} onClick={() => setView(new Date(y, m + 1, 1))}>›</button>
        </div>

        <div className="ba-grid">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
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

        <h4 className="ba-sub">Select Time</h4>
        <div className="ba-times">
          {TIME_SLOTS.map((t) => {
            const off = isUnavailable(t);
            return (
              <button
                key={t}
                type="button"
                disabled={off}
                className={`ba-time ${selTime === t ? 'sel' : ''}`}
                onClick={() => pickTime(t)}
              >
                {t}
              </button>
            );
          })}
        </div>

        {err && <div className="field-error" style={{ marginTop: 8 }}>{err}</div>}

        <div className="ba-legend">
          <span><i className="dot sel" /> Selected</span>
          <span><i className="dot av" /> Available</span>
          <span><i className="dot full" /> Full</span>
        </div>

        <button type="button" className="btn btn-primary" style={{ marginTop: 12 }} onClick={confirm}>
          Confirm Date &amp; Time
        </button>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function BookAppointment() {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [slot, setSlot] = useState(null); // { date: Date, time: string }
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [showSheet, setShowSheet] = useState(false);
  const [booked, setBooked] = useState(null);

  function handleContinue() {
    const e = {};
    if (!purpose) e.purpose = 'Please select a purpose of visit.';
    if (!slot) e.slot = 'Please select an appointment date and time.';
    if (Object.keys(e).length > 0) {
      setErrors(e);
      setBanner('Please complete the required fields.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const dateStr = formatDate(slot.date);
    // Slot taken in the meantime?
    if (takenSlots(dateStr).includes(slot.time)) {
      setErrors({ slot: 'Please pick another schedule.' });
      setBanner('The selected schedule is no longer available. Please choose another schedule.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const list = getAppointments();
    const appt = {
      id: Date.now(),
      ref: nextRef(list),
      purpose,
      notes: notes.trim(),
      date: dateStr,
      time: slot.time,
      status: 'Pending',
      location: LOCATION,
    };
    saveAppointments([appt, ...list]);
    setBooked(appt);
    window.scrollTo({ top: 0 });
  }

  const styles = (
    <style>{`
      .ba-title { font-size: 20px; margin: 0 0 2px; color: #17483a; }
      .ba-sub-text { font-size: 13px; color: #6b7c74; margin: 0 0 16px; }
      textarea.input { min-height: 90px; resize: vertical; font-family: inherit; }
      .ba-datebtn { display: flex; justify-content: space-between; align-items: center; text-align: left; cursor: pointer; }
      .ba-datebtn.placeholder { color: #8a9a92; }
      .ba-selected { background: #eef3f0; border-radius: 8px; padding: 10px 12px; font-size: 11px; color: #6b7c74; margin-bottom: 14px; }
      .ba-selected strong { display: block; color: #1b2a24; font-size: 12px; margin-top: 2px; }
      .ba-actions { display: flex; gap: 10px; margin-top: 6px; }

      .ba-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; }
      .ba-sheet {
        position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
        width: 100%; max-width: 430px; max-height: 92vh; overflow-y: auto;
        background: #fff; border-radius: 20px 20px 0 0; padding: 10px 16px 20px;
      }
      .ba-handle { width: 40px; height: 4px; background: #d4dcd8; border-radius: 4px; margin: 0 auto 10px; }
      .ba-sheet-title { font-size: 15px; margin: 0 0 8px; }
      .ba-month { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 13px; }
      .ba-month button { background: none; border: none; font-size: 20px; cursor: pointer; color: #1b2a24; padding: 0 8px; }
      .ba-month button:disabled { color: #c3cdc8; cursor: default; }
      .ba-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
      .ba-wd { text-align: center; font-size: 11px; color: #6b7c74; padding: 4px 0; }
      .ba-day {
        height: 34px; border-radius: 8px; border: 1px solid #cfdad4; background: #fff;
        font-size: 12px; color: #1b2a24; cursor: pointer;
      }
      .ba-day:disabled { background: #eef3f0; border-color: #eef3f0; color: #b5c0ba; cursor: default; }
      .ba-day.sel { background: #1f6b4f; border-color: #1f6b4f; color: #fff; font-weight: 700; }
      .ba-sub { font-size: 13px; margin: 16px 0 8px; }
      .ba-times { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .ba-time {
        padding: 10px 0; border-radius: 8px; border: 1px solid #cfdad4; background: #fff;
        font-size: 12px; color: #1b2a24; cursor: pointer;
      }
      .ba-time:disabled { background: #eef3f0; border-color: #eef3f0; color: #b5c0ba; cursor: default; }
      .ba-time.sel { background: #1f6b4f; border-color: #1f6b4f; color: #fff; font-weight: 700; }
      .ba-legend { display: flex; gap: 14px; font-size: 11px; color: #6b7c74; margin-top: 10px; }
      .ba-legend .dot { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 4px; border: 1px solid #cfdad4; }
      .ba-legend .dot.sel { background: #1f6b4f; border-color: #1f6b4f; }
      .ba-legend .dot.av { background: #fff; }
      .ba-legend .dot.full { background: #eef3f0; border-color: #eef3f0; }

      .ba-done { text-align: center; }
      .ba-check {
        width: 56px; height: 56px; border-radius: 50%; background: #e3f0ea; color: #1f6b4f;
        font-size: 26px; display: flex; align-items: center; justify-content: center; margin: 8px auto 12px;
      }
      .ba-done h2 { margin: 0 0 2px; font-size: 20px; }
      .ba-done p { margin: 0 0 16px; font-size: 13px; color: #6b7c74; }
      .ba-details { background: #fff; border: 1px solid #cfdad4; border-radius: 12px; padding: 4px 14px; text-align: left; margin-bottom: 16px; }
      .ba-row { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; font-size: 12px; border-bottom: 1px solid #eef3f0; }
      .ba-row:last-child { border-bottom: none; }
      .ba-row span { color: #6b7c74; }
      .ba-row strong { text-align: right; }

      /* Desktop only: left-aligned white card, small buttons on the right (like the Figma) */
      @media (min-width: 1024px) {
        .patient-main .page.ba-page { max-width: none; margin: 0; padding: 24px 16px; }
        .ba-title { font-size: 24px; }
        .ba-card {
          background: #fff; border: 1px solid #cfdad4; border-radius: 12px;
          padding: 20px; max-width: 760px;
        }
        .ba-card .field:last-of-type { margin-bottom: 0; }
        .ba-actions { justify-content: flex-end; margin-top: 16px; }
        .ba-actions .btn { width: auto; padding: 8px 22px; font-size: 13px; }

        /* Date & time popup: centered modal instead of a bottom sheet */
        .ba-backdrop { display: flex; align-items: center; justify-content: center; padding: 20px; }
        .ba-sheet {
          position: static; transform: none; bottom: auto; left: auto;
          width: 100%; max-width: 540px; max-height: 90vh;
          border-radius: 14px; padding: 18px 22px 20px;
        }
        .ba-handle { display: none; }
        .ba-day { height: 30px; border-color: transparent; }
        .ba-day:disabled { background: transparent; border-color: transparent; }
        .ba-day.sel { border-color: #1f6b4f; }
        .ba-times { gap: 8px; }
        .ba-time { padding: 8px 0; }
      }
    `}</style>
  );

  /* ----- Confirmation screen ----- */
  if (booked) {
    return (
      <>
        {styles}
        <div className="page ba-done">
          <div className="ba-check">✓</div>
          <h2>Appointment Booked</h2>
          <p>Please wait for confirmation.</p>

          <div className="ba-details">
            <div className="ba-row"><span>Reference no.</span><strong>{booked.ref}</strong></div>
            <div className="ba-row"><span>Purpose</span><strong>{booked.purpose}</strong></div>
            <div className="ba-row"><span>Date</span><strong>{longDate(new Date(booked.date))}</strong></div>
            <div className="ba-row"><span>Time</span><strong>{booked.time}</strong></div>
            <div className="ba-row"><span>Location</span><strong>{booked.location}</strong></div>
            <div className="ba-row">
              <span>Status</span>
              <strong><span className="badge badge-pending" style={{ color: '#b7791f' }}>{booked.status}</span></strong>
            </div>
          </div>

          <button className="btn btn-primary" onClick={() => navigate('/patient/history')}>
            View Appointment History
          </button>
          <button className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => navigate('/patient/dashboard')}>
            Back to Dashboard
          </button>
          <p style={{ marginTop: 14, fontSize: 11 }}>A confirmation email was sent</p>
        </div>
      </>
    );
  }

  /* ----- Form ----- */
  return (
    <>
      {styles}
      <div className="page ba-page">
        <h1 className="ba-title">Book Appointment</h1>
        <p className="ba-sub-text">Choose a purpose, date, and time</p>

        <div className="ba-card">
          {banner && <div className="alert-error">{banner}</div>}

          <div className="field">
            <label>Purpose of visit *</label>
            <SheetPicker
              title="Purpose of visit"
              placeholder="Select purpose"
              options={purposes}
              value={purpose}
              onChange={(v) => {
                setPurpose(v);
                setErrors((x) => ({ ...x, purpose: '' }));
              }}
              error={errors.purpose}
            />
            {errors.purpose && <div className="field-error">{errors.purpose}</div>}
          </div>

          <div className="field">
            <label>Notes (optional)</label>
            <textarea
              className="input"
              placeholder="Describe your concern"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Date &amp; time *</label>
            <button
              type="button"
              className={`input ba-datebtn ${errors.slot ? 'error' : ''} ${slot ? '' : 'placeholder'}`}
              onClick={() => setShowSheet(true)}
            >
              <span>{slot ? `${longDate(slot.date)} at ${slot.time}` : 'Select date and time'}</span>
              <Icon name="calendar" size={16} />
            </button>
            {errors.slot && <div className="field-error">{errors.slot}</div>}
          </div>

          {slot && (
            <div className="ba-selected">
              Selected:
              <strong>{longDate(slot.date)} at {slot.time}</strong>
            </div>
          )}

          <div className="ba-actions">
            <button className="btn btn-outline" onClick={() => navigate('/patient/dashboard')}>Cancel</button>
            <button className="btn btn-primary" onClick={handleContinue}>Continue</button>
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
    </>
  );
}