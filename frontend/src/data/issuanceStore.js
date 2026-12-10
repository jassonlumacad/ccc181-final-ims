// Medical documents issued by the admin (Document Issuance page).
// Saved in localStorage so the log stays after a refresh.
// The patient's "Medical Documents" page also reads these (see documentsData.js).
// Sample data follows the Figma design (mock data only).

import { formatDate } from './appointmentStore';

const KEY = 'adminIssuedDocuments';

// {name} is replaced with the patient's name when the document is shown or printed
export const DOCUMENT_TYPES = [
  {
    value: 'Medical Certificate',
    body: 'This is to certify that {name} was seen and examined at the MSU at Naawan Infirmary, and this certificate is issued for the purpose stated below.',
  },
  {
    value: 'Fit-to-Work Clearance',
    body: 'This is to certify that {name} was examined at the MSU at Naawan Infirmary and is found medically fit to work.',
  },
  {
    value: 'Excuse Slip',
    body: 'This is to certify that {name} was seen at the MSU at Naawan Infirmary and is excused for the reason stated below.',
  },
  {
    value: 'Laboratory Request',
    body: 'The MSU at Naawan Infirmary requests the laboratory examination(s) stated below for {name}.',
  },
];

export function bodyFor(type) {
  return DOCUMENT_TYPES.find((t) => t.value === type)?.body || '';
}

const SEED = [
  {
    id: 'd1', ref: 'MSUN-0091', date: 'Nov 17, 2026', patient: 'Ana Reyes',
    email: 'ana.reyes@msunaawan.edu.ph', idNumber: 'E-00871', type: 'Fit-to-Work Clearance',
    purpose: 'Return to work', issuedBy: 'Dr. Reyes', body: bodyFor('Fit-to-Work Clearance'),
  },
  {
    id: 'd2', ref: 'MSUN-0090', date: 'Nov 16, 2026', patient: 'Lea Cruz',
    email: 'lea.cruz@msunaawan.edu.ph', idNumber: '2022-00310', type: 'Laboratory Request',
    purpose: 'Complete blood count', issuedBy: 'Nurse Santos', body: bodyFor('Laboratory Request'),
  },
];

function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage unavailable: the page still works for this session
  }
}

// Newest first
export function getIssuedDocuments() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // broken data: fall back to the sample data
  }
  save(SEED);
  return SEED;
}

// "MSUN-0092": one more than the highest number used so far
export function nextDocRef(list = getIssuedDocuments()) {
  const nums = list
    .map((d) => parseInt(String(d.ref).replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const next = Math.max(91, ...nums) + 1;
  return `MSUN-${String(next).padStart(4, '0')}`;
}

// Saves the document and returns the new list, so the page can show it right away
export function issueDocument({ patient, type, purpose, issuedBy }) {
  const list = getIssuedDocuments();
  const entry = {
    id: `d${Date.now()}`,
    ref: nextDocRef(list),
    date: formatDate(new Date()),
    patient: patient.fullName,
    email: patient.email || '',
    idNumber: patient.idNumber || '',
    type,
    purpose,
    issuedBy,
    body: bodyFor(type),
  };
  const next = [entry, ...list];
  save(next);
  return next;
}