const CATS = {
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

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');

const val = (v) => (v && String(v).trim() ? esc(v) : '—');

function buildHtml({ name, id, course, email, phone, date, c }) {
  const meds = c.noMedication ? 'No medication prescribed' : c.medicines;
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Consultation_Form - ${esc(name)}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #1c2b25; font-size: 12px; }
  .page { position: relative; width: 210mm; min-height: 297mm; padding: 16mm 16mm 40mm; overflow: hidden; }
  .head { display: flex; flex-direction: column; margin-bottom: 14px; }
  .uni { font-size: 20px; font-weight: 700; color: #1a4a3c; }
  .sub { font-size: 11px; font-weight: 700; color: #2d7a5f; letter-spacing: .3px; }
  .title { text-align: center; font-size: 15px; font-weight: 700; margin: 14px 0 12px; }
  .sec { background: #cfe5da; color: #1a4a3c; font-weight: 700; font-size: 11px; padding: 3px 6px; margin: 12px 0 6px; }
  .line { margin: 2px 0 2px 4px; line-height: 1.5; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; margin-left: 4px; }
  .sign { margin-top: 36px; text-align: right; }
  .sign strong { display: block; font-size: 12px; }
  .sign span { display: block; font-size: 10px; color: #6b7f76; }
  .wave { position: absolute; left: 0; right: 0; bottom: 0; height: 32mm; }
</style>
</head>
<body>
<div class="page">
  <div class="head">
    <div class="uni">MINDANAO STATE UNIVERSITY</div>
    <div class="sub">NAAWAN CAMPUS · HEALTH SERVICE</div>
  </div>
  <div class="title">MEDICAL CONSULTATION FORM</div>

  <div class="sec">Patient Information</div>
  <div class="line">Patient Number: ${val(id)}</div>
  <div class="line">Name: ${val(name)}</div>
  <div class="line">Year &amp; Course: ${val(course)}</div>
  <div class="line">Email Address: ${val(email)}</div>
  <div class="line">Contact Number: ${val(phone)}</div>
  <div class="line">Date of Examination: ${val(date)}</div>

  <div class="sec">Chief Complaint</div>
  <div class="line">${val(c.complaint)}</div>
  <div class="line">General Appearance: ${val(c.general)}</div>

  <div class="sec">Vital Signs</div>
  <div class="cols">
    <div class="line">Height: ${val(c.height)}</div>
    <div class="line">Blood Pressure: ${val(c.bp)}</div>
    <div class="line">Weight: ${val(c.weight)}</div>
    <div class="line">Pulse Rate: ${val(c.pulse)}</div>
    <div class="line">Temperature: ${val(c.temp)}</div>
    <div class="line">O2 Saturation: ${val(c.o2)}</div>
  </div>

  <div class="sec">Physical Examination</div>
  <div class="cols">
    <div class="line">Skin: ${val(c.skin)}</div>
    <div class="line">HEENT: ${val(c.heent)}</div>
    <div class="line">Neck: ${val(c.neck)}</div>
    <div class="line">Chest/Lungs: ${val(c.chest)}</div>
    <div class="line">Heart: ${val(c.heart)}</div>
    <div class="line">Abdomen: ${val(c.abdomen)}</div>
    <div class="line">Genitourinary: ${val(c.genitourinary)}</div>
    <div class="line">Extremities: ${val(c.extremities)}</div>
    <div class="line">Neurologic: ${val(c.neurologic)}</div>
    <div class="line">Motor – Right: ${val(c.motorRight)} &nbsp; Left: ${val(c.motorLeft)}</div>
  </div>

  <div class="sec">Diagnosis</div>
  <div class="line">${val(c.diagnosis)} (Category: ${esc(CATS[c.category] || '—')})</div>

  <div class="sec">Treatment and Management</div>
  <div class="line">${val(c.treatment)}</div>
  <div class="line">Prescribed Medicines: ${val(meds)}</div>
  ${c.remarks ? `<div class="line">Remarks: ${val(c.remarks)}</div>` : ''}

  <div class="sign">
    <strong>${val(c.recordedBy)}</strong>
    <span>Infirmary Nurse</span>
  </div>

  <svg class="wave" viewBox="0 0 800 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 50 C 200 10, 400 90, 800 30 L800 120 L0 120 Z" fill="#cfe5da"/>
    <path d="M0 80 C 250 50, 500 100, 800 65 L800 120 L0 120 Z" fill="#2d7a5f"/>
  </svg>
</div>
</body>
</html>`;
}

/* Opens the form in its own window and starts printing.
   In the print dialog, choose "Save as PDF" to download it. */
export function printConsultation(data) {
  const w = window.open('', '_blank');
  if (!w) {
    alert('Please allow pop-ups for this site to print or download the form.');
    return;
  }
  w.document.open();
  w.document.write(buildHtml(data));
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 400);
}