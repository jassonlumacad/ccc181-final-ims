import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';
import { getPatients } from '../data/patientsStore';
import {
  getMedicines, getIssuances, issueMedicine, getStatus, formatShortDate,
} from '../data/medicineStore';
import '../admin-appointments.css';
import '../admin-patients.css';
import '../admin-medicines.css';

// A search box with a dropdown list (used for the patient and the medicine)
function Combobox({ id, placeholder, options, value, onSelect, error }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = options.find((o) => o.value === value);
  const q = query.trim().toLowerCase();
  const shown = options.filter((o) => !q || `${o.label} ${o.hint || ''}`.toLowerCase().includes(q));

  function pick(o) {
    if (o.disabled) return;
    onSelect(o.value);
    setOpen(false);
    setQuery('');
  }

  return (
    <div className="mm-combo">
      <input
        id={id}
        className={`input ${error ? 'error' : ''}`}
        placeholder={placeholder}
        autoComplete="off"
        value={open ? query : (selected ? selected.label : '')}
        onFocus={() => { setOpen(true); setQuery(''); }}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onBlur={() => setOpen(false)}
      />
      {open && (
        <ul className="mm-combo-list" role="listbox">
          {shown.length === 0 && <li className="mm-combo-empty">No results</li>}
          {shown.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`mm-combo-item ${o.value === value ? 'is-selected' : ''} ${o.disabled ? 'is-disabled' : ''}`}
              onMouseDown={(e) => { e.preventDefault(); pick(o); }}
            >
              <span>{o.label}</span>
              {o.hint && <span className="mm-combo-hint">{o.hint}</span>}
            </li>
          ))}
        </ul>
      )}
      {error && <div className="pt-error">{error}</div>}
    </div>
  );
}

export default function AdminMedicineIssue() {
  const [patients] = useState(() => getPatients());
  const [medicines, setMedicines] = useState(() => getMedicines().filter((m) => m.active !== false));
  const [issuances, setIssuances] = useState(() => getIssuances());

  const [patientId, setPatientId] = useState('');
  const [medicineId, setMedicineId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState(false);

  // The green message disappears by itself
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(false), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const patient = patients.find((p) => p.id === patientId);
  const medicine = medicines.find((m) => m.id === medicineId);

  const patientOptions = patients.map((p) => ({
    value: p.id,
    label: `${p.fullName} (${p.idNumber})`,
    hint: p.idNumber,
  }));

  const medicineOptions = medicines.map((m) => {
    const s = getStatus(m);
    const blocked = s === 'Out of Stock' || s === 'Expired';
    return {
      value: m.id,
      label: m.name,
      hint: blocked ? `${s} · not selectable` : `${m.dosageForm} · ${m.quantity} ${m.unit}`,
      disabled: blocked,
    };
  });

  const qty = Number(quantity);
  const validQty = quantity !== '' && Number.isInteger(qty) && qty > 0;
  const current = medicine ? Number(medicine.quantity) : null;
  const updated = medicine && validQty ? Math.max(0, current - qty) : null;

  function validate() {
    const e = {};
    if (!patientId) e.patient = 'Patient must be selected.';
    if (!medicineId) e.medicine = 'Medicine must be selected.';
    if (quantity === '') e.quantity = 'This field is required.';
    else if (!validQty) e.quantity = 'Please enter a valid quantity.';
    else if (medicine && qty > current) e.quantity = 'Quantity must not exceed available stock.';
    return e;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setConfirm(true);
  }

  function confirmIssue() {
    const result = issueMedicine({
      patient: patient.fullName,
      medicineId,
      quantity: qty,
      notes: notes.trim(),
    });
    setMedicines(result.medicines.filter((m) => m.active !== false));
    setIssuances(result.issuances);
    setConfirm(false);
    clearForm();
    setToast(true);
  }

  function clearForm() {
    setPatientId('');
    setMedicineId('');
    setQuantity('');
    setNotes('');
    setErrors({});
  }

  const unit = medicine?.unit || '';

  return (
    <div>
      {toast && (
        <div className="appt-toast" role="status">
          <strong>Medicine issuance recorded successfully.</strong>
          <span className="mm-toast-sub">Stock quantity has been updated.</span>
        </div>
      )}

      <h1 className="admin-title">Medicine Issuance</h1>
      <p className="admin-subtitle">Select a patient and medicine, then record the quantity issued</p>

      <div className="mm-issue-grid">
        <form className="card mm-form" onSubmit={handleSubmit} noValidate>
          <h3 className="mm-section-title">Issue Medicine</h3>

          <div className="field">
            <label htmlFor="mi-patient">Select Patient *</label>
            <Combobox
              id="mi-patient"
              placeholder="Search patient name or ID"
              options={patientOptions}
              value={patientId}
              onSelect={(v) => { setPatientId(v); setErrors((er) => ({ ...er, patient: '' })); }}
              error={errors.patient}
            />
          </div>

          <div className="field">
            <label htmlFor="mi-medicine">Select Medicine *</label>
            <Combobox
              id="mi-medicine"
              placeholder="Select medicine"
              options={medicineOptions}
              value={medicineId}
              onSelect={(v) => { setMedicineId(v); setErrors((er) => ({ ...er, medicine: '', quantity: '' })); }}
              error={errors.medicine}
            />
          </div>

          <div className="field">
            <label htmlFor="mi-qty">Quantity to Issue *</label>
            <input
              id="mi-qty"
              className={`input ${errors.quantity ? 'error' : ''}`}
              type="number"
              min="1"
              placeholder="0"
              value={quantity}
              onChange={(e) => { setQuantity(e.target.value); setErrors((er) => ({ ...er, quantity: '' })); }}
            />
            {errors.quantity && <div className="pt-error">{errors.quantity}</div>}
          </div>

          <div className="mm-stock-box">
            <div>
              <span className="mm-stock-label">Current stock</span>
              <strong>{medicine ? `${current} ${unit}` : '-'}</strong>
            </div>
            <div>
              <span className="mm-stock-label">Issuing</span>
              <strong>{validQty ? `- ${qty}` : '-'}</strong>
            </div>
            <div>
              <span className="mm-stock-label">Updated stock</span>
              <strong>{updated !== null ? `${updated} ${unit}` : '-'}</strong>
            </div>
          </div>

          <div className="field">
            <label htmlFor="mi-notes">Notes (optional)</label>
            <textarea
              id="mi-notes"
              className="input"
              rows={3}
              placeholder="Dosage instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="mm-form-actions">
            <button type="submit" className="btn btn-primary">Issue Medicine</button>
            <button type="button" className="btn btn-outline" onClick={clearForm}>Clear</button>
          </div>
        </form>

        <div className="card mm-form">
          <h3 className="mm-section-title">Recent Issuances</h3>
          <div className="pt-table-wrap">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Patient</th>
                  <th>Medicine</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {issuances.slice(0, 8).map((i) => (
                  <tr key={i.id}>
                    <td>{formatShortDate(i.date)}</td>
                    <td>{i.patient}</td>
                    <td>{i.medicine}</td>
                    <td>{i.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {confirm && (
        <Modal onClose={() => setConfirm(false)}>
          <h3 className="logout-title">Confirm Medicine Issuance</h3>
          <p className="logout-text">
            Review the medicine and quantity before recording the issuance. Patient: {patient?.fullName} ({patient?.idNumber}) · {medicine?.name} · {qty} {unit}
          </p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirmIssue}>Confirm Issuance</button>
          </div>
        </Modal>
      )}
    </div>
  );
}