import { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import logo from '../assets/logo.jpg';
import { getPatients } from '../data/patientsStore';
import { formatDate, LOCATION } from '../data/appointmentStore';
import {
  DOCUMENT_TYPES, bodyFor, getIssuedDocuments, issueDocument, nextDocRef,
} from '../data/issuanceStore';
import '../admin-appointments.css';
import '../admin-patients.css';
import '../admin-documents.css';

const REQUIRED = 'This field is required.';

// A search box with a dropdown list (used for the patient)
function Combobox({ id, placeholder, options, value, onSelect, error }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = options.find((o) => o.value === value);
  const q = query.trim().toLowerCase();
  const shown = options.filter((o) => !q || `${o.label} ${o.hint || ''}`.toLowerCase().includes(q));

  function pick(o) {
    onSelect(o.value);
    setOpen(false);
    setQuery('');
  }

  return (
    <div className="dc-combo">
      <input
        id={id}
        className={`input ${error ? 'error' : ''}`}
        placeholder={placeholder}
        autoComplete="off"
        value={open ? query : (selected ? selected.display : '')}
        onFocus={() => { setOpen(true); setQuery(''); }}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onBlur={() => setOpen(false)}
      />
      {open && (
        <ul className="dc-combo-list" role="listbox">
          {shown.length === 0 && <li className="dc-combo-empty">No results</li>}
          {shown.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`dc-combo-item ${o.value === value ? 'is-selected' : ''}`}
              onMouseDown={(e) => { e.preventDefault(); pick(o); }}
            >
              <span>{o.label}</span>
              {o.hint && <span className="dc-combo-hint">{o.hint}</span>}
            </li>
          ))}
        </ul>
      )}
      {error && <div className="pt-error">{error}</div>}
    </div>
  );
}

/* defaultIssuer = the name filled in "Issued By" (admin: "Nurse Admin", physician: "Infirmary Physician") */
export default function AdminDocuments({ defaultIssuer = 'Nurse Admin' }) {
  const [patients] = useState(() => getPatients());
  const [log, setLog] = useState(() => getIssuedDocuments());

  const [patientId, setPatientId] = useState('');
  const [type, setType] = useState(DOCUMENT_TYPES[0].value);
  const [purpose, setPurpose] = useState('');
  const [issuedBy, setIssuedBy] = useState(defaultIssuer);
  const [errors, setErrors] = useState({});
  const [prepared, setPrepared] = useState(null); // a copy of the form, shown in the preview
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState(false);

  const dateIssued = formatDate(new Date());

  // The green message disappears by itself
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(false), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const patientOptions = patients.map((p) => ({
    value: p.id,
    label: p.fullName,
    hint: p.idNumber,
    display: `${p.fullName} (${p.idNumber})`,
  }));

  // Changing the form means the preview is out of date: prepare it again
  function change(setter, errorKey) {
    return (value) => {
      setter(value);
      setPrepared(null);
      if (errorKey) setErrors((er) => ({ ...er, [errorKey]: '' }));
    };
  }

  function handlePrepare(ev) {
    ev.preventDefault();
    const found = {};
    if (!patientId) found.patient = 'Patient not selected.';
    if (!purpose.trim()) found.purpose = 'Purpose / Remarks is required.';
    if (!issuedBy.trim()) found.issuedBy = REQUIRED;
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setPrepared(null);
      return;
    }
    setPrepared({
      patient: patients.find((p) => p.id === patientId),
      type,
      purpose: purpose.trim(),
      issuedBy: issuedBy.trim(),
      date: dateIssued,
      ref: nextDocRef(),
    });
  }

  function handleClear() {
    setPatientId('');
    setType(DOCUMENT_TYPES[0].value);
    setPurpose('');
    setIssuedBy(defaultIssuer);
    setErrors({});
    setPrepared(null);
  }

  function confirmIssuance() {
    setLog(issueDocument({
      patient: prepared.patient,
      type: prepared.type,
      purpose: prepared.purpose,
      issuedBy: prepared.issuedBy,
    }));
    setConfirm(false);
    handleClear();
    setToast(true);
  }

  // What the preview shows: the prepared document, or the selected type while empty
  const previewType = prepared ? prepared.type : type;

  return (
    <div>
      {toast && (
        <div className="appt-toast appt-noprint" role="status">
          <strong>Medical document issuance recorded successfully.</strong>
          <span>The document was added to the Recent Issuance Log.</span>
        </div>
      )}

      <div className="appt-noprint">
        <h1 className="admin-title">Medical Document Issuance</h1>
        <p className="admin-subtitle">Prepare a document and record its issuance</p>
      </div>

      <div className="dc-grid">
        {/* Left: form */}
        <form className="card dc-card appt-noprint" onSubmit={handlePrepare} noValidate>
          <div className="field">
            <label htmlFor="dc-patient">Select Patient *</label>
            <Combobox
              id="dc-patient"
              placeholder="Search patient name or ID"
              options={patientOptions}
              value={patientId}
              onSelect={change(setPatientId, 'patient')}
              error={errors.patient}
            />
          </div>

          <div className="field">
            <label htmlFor="dc-type">Document Type *</label>
            <select
              id="dc-type"
              className="input"
              value={type}
              onChange={(e) => change(setType)(e.target.value)}
            >
              {DOCUMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.value}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="dc-purpose">Purpose / Remarks *</label>
            <textarea
              id="dc-purpose"
              className={`input ${errors.purpose ? 'error' : ''}`}
              rows={3}
              placeholder="e.g. For enrollment requirements"
              value={purpose}
              onChange={(e) => change(setPurpose, 'purpose')(e.target.value)}
            />
            {errors.purpose && <div className="pt-error">{errors.purpose}</div>}
          </div>

          <div className="dc-row2">
            <div className="field">
              <label htmlFor="dc-by">Issued By *</label>
              <input
                id="dc-by"
                className={`input ${errors.issuedBy ? 'error' : ''}`}
                value={issuedBy}
                onChange={(e) => change(setIssuedBy, 'issuedBy')(e.target.value)}
              />
              {errors.issuedBy && <div className="pt-error">{errors.issuedBy}</div>}
            </div>
            <div className="field">
              <label htmlFor="dc-date">Date Issued *</label>
              <input id="dc-date" className="input" value={dateIssued} readOnly />
            </div>
          </div>

          <div className="dc-actions">
            <button type="submit" className="btn btn-primary">Prepare Document</button>
            <button type="button" className="btn btn-outline" onClick={handleClear}>Clear</button>
          </div>
        </form>

        {/* Right: preview */}
        <div className="card dc-card dc-preview-card">
          <h3 className="dc-heading appt-noprint">Document Preview</h3>

          <div className="dc-paper">
            {prepared ? (
              <>
                <div className="dc-paper-head">
                  <img src={logo} alt="" />
                  <div>
                    <strong>Infirmary Management System</strong>
                    <span>{LOCATION}</span>
                  </div>
                </div>
                <h2 className="dc-paper-title">{previewType.toUpperCase()}</h2>
                <p className="dc-paper-body">
                  {bodyFor(prepared.type).replace('{name}', prepared.patient.fullName)}
                </p>
                <div className="dc-paper-info">
                  <div><b>Patient:</b> {prepared.patient.fullName}</div>
                  <div><b>ID No.:</b> {prepared.patient.idNumber}</div>
                  <div><b>Purpose / Remarks:</b> {prepared.purpose}</div>
                  <div><b>Date issued:</b> {prepared.date}</div>
                  <div><b>Reference no.:</b> {prepared.ref}</div>
                </div>
                <div className="dc-paper-sign">
                  <span>{prepared.issuedBy}</span>
                  <small>Issued by</small>
                </div>
              </>
            ) : (
              <>
                <h2 className="dc-paper-title">{previewType.toUpperCase()}</h2>
                <p className="dc-paper-hint">
                  Fill in the form and click Prepare Document to see the preview.
                </p>
              </>
            )}
          </div>

          <div className="dc-actions dc-preview-actions appt-noprint">
            <button
              type="button"
              className="btn btn-outline"
              disabled={!prepared}
              onClick={() => window.print()}
            >
              Print
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!prepared}
              onClick={() => setConfirm(true)}
            >
              Record Issuance
            </button>
          </div>
        </div>
      </div>

      {/* Recent Issuance Log */}
      <div className="card dc-card appt-noprint" style={{ marginTop: 16 }}>
        <h3 className="dc-heading">Recent Issuance Log</h3>
        <div className="pt-table-wrap">
          <table className="recent-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Patient</th>
                <th>Document</th>
                <th>Issued By</th>
              </tr>
            </thead>
            <tbody>
              {log.slice(0, 8).map((d) => (
                <tr key={d.id}>
                  <td>{d.date}</td>
                  <td>{d.patient}</td>
                  <td>{d.type}</td>
                  <td>{d.issuedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {confirm && prepared && (
        <Modal onClose={() => setConfirm(false)}>
          <h3 className="logout-title">Confirm Medical Document Issuance</h3>
          <p className="logout-text">
            Review the document before recording the issuance. Patient: {prepared.patient.fullName} · Document: {prepared.type} · Purpose: {prepared.purpose} · Date: {prepared.date}
          </p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirmIssuance}>Confirm Issuance</button>
          </div>
        </Modal>
      )}
    </div>
  );
}