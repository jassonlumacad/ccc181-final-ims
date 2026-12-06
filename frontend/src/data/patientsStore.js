// Patient records used by the admin "Patient Records" page.
// Saved in localStorage so added/updated patients stay after a refresh.
// Sample data follows the Figma design (mock data only, no real people).

const KEY = 'adminPatients';

const SEED = [
  {
    id: 'p1', idNumber: '2024-00123', fullName: 'Juan Dela Cruz', email: 'juan.delacruz@msunaawan.edu.ph',
    type: 'Student', courseYear: 'BSIT - 3rd Year', ageSex: '21 / Male', contact: '0912 345 6789',
    bloodType: 'O+', allergies: 'Penicillin', emergency: 'Maria Dela Cruz - 0917 111 2222', lastVisit: 'Nov 18, 2026',
  },
  {
    id: 'p2', idNumber: '2023-00456', fullName: 'Maria Santos', email: 'maria.santos@msunaawan.edu.ph',
    type: 'Student', courseYear: 'BSN - 4th Year', ageSex: '22 / Female', contact: '0923 456 7890',
    bloodType: 'A+', allergies: 'None', emergency: 'Rosa Santos - 0918 222 3333', lastVisit: 'Nov 12, 2026',
  },
  {
    id: 'p3', idNumber: 'E-00871', fullName: 'Ana Reyes', email: 'ana.reyes@msunaawan.edu.ph',
    type: 'Employee', courseYear: '', ageSex: '34 / Female', contact: '0934 567 8901',
    bloodType: 'B+', allergies: 'Dust', emergency: 'Pedro Reyes - 0919 333 4444', lastVisit: 'Oct 30, 2026',
  },
  {
    id: 'p4', idNumber: '2024-00987', fullName: 'Mark Lim', email: 'mark.lim@msunaawan.edu.ph',
    type: 'Student', courseYear: 'BSED - 2nd Year', ageSex: '20 / Male', contact: '0945 678 9012',
    bloodType: 'AB+', allergies: 'None', emergency: 'Grace Lim - 0920 444 5555', lastVisit: 'Oct 21, 2026',
  },
  {
    id: 'p5', idNumber: '2022-00310', fullName: 'Lea Cruz', email: 'lea.cruz@msunaawan.edu.ph',
    type: 'Student', courseYear: 'BSBA - 4th Year', ageSex: '22 / Female', contact: '0956 789 0123',
    bloodType: 'O-', allergies: 'Shellfish', emergency: 'Ben Cruz - 0921 555 6666', lastVisit: 'Oct 05, 2026',
  },
];

function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage unavailable: the page still works for this session
  }
}

export function getPatients() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // broken data: fall back to the sample data
  }
  save(SEED);
  return SEED;
}

// Each function saves the new list and returns it, so the page can show it right away
export function addPatient(data) {
  const next = [{ ...data, id: `p${Date.now()}`, lastVisit: '-' }, ...getPatients()];
  save(next);
  return next;
}

export function updatePatient(id, data) {
  const next = getPatients().map((p) => (p.id === id ? { ...p, ...data } : p));
  save(next);
  return next;
}