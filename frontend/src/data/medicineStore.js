// Medicines and issuance records for the admin "Medicine Inventory" pages.
// Saved in localStorage so changes stay after a refresh.
// Sample data follows the Figma design (mock data only).

const MED_KEY = 'adminMedicines';
const ISS_KEY = 'adminIssuances';

export const CATEGORIES = ['Analgesic', 'Antibiotic', 'Antihistamine', 'Rehydration', 'Antacid', 'Vitamin', 'Other'];
export const DOSAGE_FORMS = ['Tablet', 'Capsule', 'Syrup', 'Sachet', 'Ointment', 'Injection', 'Other'];
export const UNITS = ['tablets', 'capsules', 'sachets', 'bottles', 'tubes', 'vials', 'pieces'];

const SEED_MEDS = [
  {
    id: 'm1', name: 'Paracetamol 500mg', genericName: 'Acetaminophen', category: 'Analgesic',
    dosageForm: 'Tablet', quantity: 12, unit: 'tablets', reorderLevel: 20, expiryDate: '2027-08-31',
    batchNo: 'PCM-2026-01', supplier: 'MedSupply Co.', notes: '', active: true,
  },
  {
    id: 'm2', name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', category: 'Antibiotic',
    dosageForm: 'Capsule', quantity: 0, unit: 'capsules', reorderLevel: 20, expiryDate: '2027-03-31',
    batchNo: 'AMX-2026-02', supplier: 'MedSupply Co.', notes: '', active: true,
  },
  {
    id: 'm3', name: 'Cetirizine 10mg', genericName: 'Cetirizine', category: 'Antihistamine',
    dosageForm: 'Tablet', quantity: 60, unit: 'tablets', reorderLevel: 20, expiryDate: '2026-12-31',
    batchNo: 'CTZ-2025-07', supplier: 'MedSupply Co.', notes: '', active: true,
  },
  {
    id: 'm4', name: 'Oral Rehydration Salts', genericName: 'ORS', category: 'Rehydration',
    dosageForm: 'Sachet', quantity: 120, unit: 'sachets', reorderLevel: 30, expiryDate: '2027-06-30',
    batchNo: 'ORS-2026-03', supplier: 'MedSupply Co.', notes: '', active: true,
  },
];

const SEED_ISSUANCES = [
  { id: 'i1', date: '2026-11-18', patient: 'Maria Santos', medicine: 'Cetirizine 10mg', quantity: 5, notes: '' },
  { id: 'i2', date: '2026-11-17', patient: 'Ana Reyes', medicine: 'Amoxicillin 500mg', quantity: 21, notes: '' },
  { id: 'i3', date: '2026-11-17', patient: 'Mark Lim', medicine: 'Oral Rehydration Salts', quantity: 3, notes: '' },
];

function write(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // storage unavailable: the page still works for this session
  }
}

function read(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // broken data: fall back to the sample data
  }
  write(key, seed);
  return seed;
}

export function getMedicines() {
  return read(MED_KEY, SEED_MEDS);
}

export function getMedicine(id) {
  return getMedicines().find((m) => m.id === id) || null;
}

export function getIssuances() {
  return read(ISS_KEY, SEED_ISSUANCES);
}

// Each function saves the new list and returns it, so the page can show it right away
export function addMedicine(data) {
  const next = [{ ...data, id: `m${Date.now()}`, active: true }, ...getMedicines()];
  write(MED_KEY, next);
  return next;
}

export function updateMedicine(id, data) {
  const next = getMedicines().map((m) => (m.id === id ? { ...m, ...data } : m));
  write(MED_KEY, next);
  return next;
}

// The record and the issuance history are kept, the medicine is just hidden
export function deactivateMedicine(id) {
  return updateMedicine(id, { active: false });
}

// Lowers the stock and adds a line to the recent issuances
export function issueMedicine({ patient, medicineId, quantity, notes }) {
  const qty = Number(quantity);
  const med = getMedicine(medicineId);
  const medicines = updateMedicine(medicineId, { quantity: Math.max(0, Number(med.quantity) - qty) });
  const issuances = [
    {
      id: `i${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      patient,
      medicine: med.name,
      quantity: qty,
      notes: notes || '',
    },
    ...getIssuances(),
  ];
  write(ISS_KEY, issuances);
  return { medicines, issuances };
}

export function getStatus(m) {
  const qty = Number(m.quantity);
  if (qty <= 0) return 'Out of Stock';
  if (m.expiryDate) {
    const days = (new Date(m.expiryDate) - new Date()) / 86400000;
    if (days < 0) return 'Expired';
    if (days <= 60) return 'Expiring Soon';
  }
  if (qty <= Number(m.reorderLevel || 0)) return 'Low Stock';
  return 'In Stock';
}

// "2027-08-31" -> "Aug 2027"
export function formatExpiry(iso) {
  if (!iso) return '-';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

// "2026-11-18" -> "Nov 18"
export function formatShortDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}