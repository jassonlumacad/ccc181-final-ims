import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Modal from '../components/Modal';
import {
  getMedicine, addMedicine, updateMedicine, deactivateMedicine,
  CATEGORIES, DOSAGE_FORMS, UNITS,
} from '../data/medicineStore';
import '../admin-appointments.css';
import '../admin-patients.css';
import '../admin-medicines.css';

const REQUIRED = 'This field is required.';

const EMPTY = {
  name: '', genericName: '', category: '', dosageForm: '', quantity: '', unit: '',
  reorderLevel: '', expiryDate: '', batchNo: '', supplier: '', notes: '',
};

const F = {
  name: { key: 'name', label: 'Medicine Name', type: 'text', placeholder: 'e.g. Paracetamol 500mg', required: true },
  genericName: { key: 'genericName', label: 'Generic Name', type: 'text', placeholder: 'e.g. Acetaminophen' },
  category: { key: 'category', label: 'Category', type: 'select', options: CATEGORIES, blank: 'Select category', required: true },
  dosageForm: { key: 'dosageForm', label: 'Dosage Form', type: 'select', options: DOSAGE_FORMS, blank: 'Tablet / Capsule / Syrup', required: true },
  quantity: { key: 'quantity', label: 'Stock Quantity', type: 'number', placeholder: '0', required: true },
  unit: { key: 'unit', label: 'Unit', type: 'select', options: UNITS, blank: 'Select unit', required: true },
  reorderLevel: { key: 'reorderLevel', label: 'Reorder Level', type: 'number', placeholder: 'e.g. 20' },
  expiryDate: { key: 'expiryDate', label: 'Expiry Date', type: 'date', required: true },
  batchNo: { key: 'batchNo', label: 'Batch / Lot No.', type: 'text', placeholder: 'Optional' },
  supplier: { key: 'supplier', label: 'Supplier', type: 'text', placeholder: 'Optional' },
  notes: { key: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Storage instructions, remarks...', full: true },
};

const ADD_SECTIONS = [
  { title: 'Medicine Information', fields: [F.name, F.genericName, F.category, F.dosageForm] },
  { title: 'Stock Details', fields: [F.quantity, F.unit, F.reorderLevel, F.expiryDate, F.batchNo, F.supplier] },
  { title: '', fields: [F.notes] },
];

const EDIT_SECTIONS = [
  { title: '', fields: [F.name, F.dosageForm, F.unit, F.quantity, F.expiryDate] },
];

function validate(form, sections) {
  const errors = {};
  sections.forEach((s) => s.fields.forEach((f) => {
    const value = String(form[f.key] ?? '').trim();
    if (f.required && !value) {
      if (f.type === 'select') errors[f.key] = `Please select ${f.label.toLowerCase()}.`;
      else if (f.type === 'date') errors[f.key] = 'Please select a valid date.';
      else errors[f.key] = REQUIRED;
      return;
    }
    if (f.type === 'number' && value && !/^\d+$/.test(value)) {
      errors[f.key] = 'Please enter a valid value.';
    }
  }));
  return errors;
}

export default function AdminMedicineForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const existing = isEdit ? getMedicine(id) : null;
  const sections = isEdit ? EDIT_SECTIONS : ADD_SECTIONS;

  const [form, setForm] = useState(() => {
    if (!existing) return EMPTY;
    const values = {};
    Object.keys(EMPTY).forEach((k) => { values[k] = existing[k] ?? ''; });
    return values;
  });
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null); // null, 'update' or 'deactivate'

  if (isEdit && !existing) {
    return (
      <div>
        <h1 className="admin-title">Edit Medicine</h1>
        <p className="admin-subtitle">This medicine was not found.</p>
        <Link to="/admin/medicines" className="link">← Back to Medicine Inventory</Link>
      </div>
    );
  }

  function handleChange(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: '' }));
  }

  function clean() {
    const data = {};
    Object.keys(form).forEach((k) => { data[k] = String(form[k]).trim(); });
    data.quantity = Number(data.quantity);
    data.reorderLevel = Number(data.reorderLevel || 0);
    return data;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form, sections);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (isEdit) {
      setConfirm('update'); // wait for "Confirm Update"
    } else {
      addMedicine(clean());
      navigate('/admin/medicines', { state: { toast: 'Medicine added successfully.' } });
    }
  }

  function confirmUpdate() {
    const data = clean();
    // Only the fields shown on the edit form are changed
    const changes = {
      name: data.name, dosageForm: data.dosageForm, unit: data.unit,
      quantity: data.quantity, expiryDate: data.expiryDate,
    };
    updateMedicine(id, changes);
    navigate('/admin/medicines', { state: { toast: 'Medicine information updated successfully.' } });
  }

  function confirmDeactivate() {
    deactivateMedicine(id);
    navigate('/admin/medicines', { state: { toast: 'Medicine successfully deactivated.' } });
  }

  function renderInput(f) {
    const common = {
      id: `mm-${f.key}`,
      className: `input ${errors[f.key] ? 'error' : ''}`,
      value: form[f.key],
      onChange: (e) => handleChange(f.key, e.target.value),
    };
    if (f.type === 'select') {
      return (
        <select {...common}>
          <option value="">{f.blank}</option>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    }
    if (f.type === 'textarea') {
      return <textarea {...common} rows={3} placeholder={f.placeholder} />;
    }
    return (
      <input
        {...common}
        type={f.type}
        min={f.type === 'number' ? 0 : undefined}
        placeholder={f.placeholder}
      />
    );
  }

  return (
    <div>
      {isEdit && <Link to="/admin/medicines" className="mm-back">← Back to Medicine Inventory</Link>}
      <h1 className="admin-title">{isEdit ? 'Edit Medicine' : 'Add Medicine'}</h1>
      <p className="admin-subtitle">
        {isEdit ? 'Update the medicine information below.' : "Enter the new medicine's information and stock details."}
      </p>

      <form className={`card mm-form ${isEdit ? 'mm-form-edit' : ''}`} onSubmit={handleSubmit} noValidate>
        {sections.map((s, i) => (
          <div key={i} className="mm-section">
            {s.title && <h3 className="mm-section-title">{s.title}</h3>}
            <div className="mm-grid">
              {s.fields.map((f) => (
                <div className={`field ${f.full ? 'mm-full' : ''}`} key={f.key}>
                  <label htmlFor={`mm-${f.key}`}>{f.label}{f.required && !isEdit ? ' *' : ''}</label>
                  {renderInput(f)}
                  {errors[f.key] && <div className="pt-error">{errors[f.key]}</div>}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="mm-form-actions">
          {isEdit ? (
            <>
              <button type="submit" className="btn btn-primary">Update</button>
              <button type="button" className="btn btn-danger-outline" onClick={() => setConfirm('deactivate')}>
                Deactivate
              </button>
            </>
          ) : (
            <>
              <button type="submit" className="btn btn-primary">Save Medicine</button>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/admin/medicines')}>
                Cancel
              </button>
            </>
          )}
        </div>
      </form>

      {confirm === 'update' && (
        <Modal onClose={() => setConfirm(null)}>
          <h3 className="logout-title">Update Medicine?</h3>
          <p className="logout-text">
            Save the changes to {form.name.trim()}? The updated stock and expiry details will replace the current record.
          </p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setConfirm(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirmUpdate}>Confirm Update</button>
          </div>
        </Modal>
      )}

      {confirm === 'deactivate' && (
        <Modal onClose={() => setConfirm(null)}>
          <h3 className="logout-title">Deactivate Medicine?</h3>
          <p className="logout-text">
            Are you sure you want to deactivate this medicine? The record and issuance history will be retained.
          </p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setConfirm(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={confirmDeactivate}>Confirm Deactivation</button>
          </div>
        </Modal>
      )}
    </div>
  );
}