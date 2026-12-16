import { LOCATION, saveAppointments, getConsultation, saveConsultation } from './appointmentStore';

/* Sample patients, one for each type, with a full profile and visit history.
   They are added to the same list the Register page uses, so every login and staff page finds them. */

const CREATED = '2026-08-15T08:00:00.000Z';

export const SAMPLE_ACCOUNTS = [
  {
    // ---- MSUN IDS student ----
    name: 'Sofia Ramos',
    firstName: 'Sofia',
    lastName: 'Ramos',
    mi: 'D.',
    sex: 'Female',
    email: 'sofia.ramos@gmail.com',
    password: 'Ids@12345',
    phone: '0917 555 0142',
    birthdate: '2010-05-14',
    address: 'Purok 3, Poblacion, Naawan, Misamis Oriental',
    studentId: '136482095731',
    lrn: '136482095731',
    yearLevel: 'Grade 10',
    guardianName: 'Maria Ramos',
    guardianPhone: '0917 555 0143',
    emergencyName: 'Maria Ramos',
    emergencyRelation: 'Mother',
    emergencyPhone: '0917 555 0143',
    bloodType: 'O+',
    allergies: 'Peanuts (mild hives)',
    existingConditions: 'Mild asthma',
    medications: 'Salbutamol inhaler as needed',
    healthHistory: 'Childhood asthma, well controlled. No hospital admissions.',
    role: 'student',
    group: 'patient',
    level: 'ids',
    status: 'active',
    newStudent: false,
    proof: null,
    proofType: null,
    proofStatus: 'approved',
    createdAt: CREATED,
  },
  {
    // ---- Employee ----
    name: 'Roberto Mendoza',
    firstName: 'Roberto',
    lastName: 'Mendoza',
    mi: 'L.',
    sex: 'Male',
    email: 'roberto.mendoza@msunaawan.edu.ph',
    password: 'Employee@123',
    phone: '0928 456 7710',
    birthdate: '1985-09-02',
    address: 'Purok 2, Bactong, Naawan, Misamis Oriental',
    employeeId: 'E-01025',
    department: 'Registrar',
    position: 'Administrative Aide',
    emergencyName: 'Lorna Mendoza',
    emergencyRelation: 'Spouse',
    emergencyPhone: '0928 456 7711',
    bloodType: 'A+',
    allergies: 'Penicillin',
    existingConditions: 'Hypertension (Stage 1)',
    medications: 'Amlodipine 5 mg once daily',
    healthHistory: 'Diagnosed with hypertension in 2023. Father has a history of diabetes.',
    role: 'employee',
    group: 'patient',
    level: '',
    status: 'active',
    newStudent: false,
    proof: null,
    proofType: null,
    proofStatus: null,
    createdAt: CREATED,
  },
  {
    // ---- Outsider ----
    name: 'Elena Navarro',
    firstName: 'Elena',
    lastName: 'Navarro',
    mi: 'C.',
    sex: 'Female',
    email: 'elena.navarro@gmail.com',
    password: 'Outsider@123',
    phone: '0935 222 1894',
    birthdate: '1990-02-18',
    address: 'Purok 4, Dala, Naawan, Misamis Oriental',
    idNumber: 'O-00112',
    emergencyName: 'Ramon Navarro',
    emergencyRelation: 'Husband',
    emergencyPhone: '0935 222 1895',
    bloodType: 'B+',
    allergies: 'None known',
    existingConditions: 'None',
    medications: 'None',
    healthHistory: 'Appendectomy in 2018. No other significant history.',
    role: 'outsider',
    group: 'patient',
    level: '',
    status: 'active',
    newStudent: false,
    proof: null,
    proofType: null,
    proofStatus: null,
    createdAt: CREATED,
  },
];

/* ---------- helpers ---------- */

// Appointment. date looks like "Dec 8, 2026", time like "9:00 AM".
const appt = (id, ref, date, time, purpose, status, notes, extra = {}) => ({
  id,
  ref,
  purpose,
  service: purpose.startsWith('Dental Service - ') ? purpose.slice(17) : '',
  previousVisit: '',
  notes,
  labFile: null,
  date,
  time,
  status,
  location: LOCATION,
  ...extra,
});

const NORMAL = {
  general: 'Patient is conscious, coherent, and ambulatory.',
  skin: 'Normal', chest: 'Normal', genitourinary: 'Normal', heent: 'Normal', heart: 'Normal',
  extremities: 'Normal', neck: 'Normal', abdomen: 'Normal', neurologic: 'Normal',
  motorRight: 'Normal', motorLeft: 'Normal',
};

// Consultation form saved by the nurse and finalized by the physician
const consult = (base, over) => ({
  ...NORMAL,
  ...base,
  resp: '18 cpm',
  noMedication: false,
  remarks: '',
  finalized: true,
  recordedBy: 'Infirmary Nurse',
  modifiedBy: 'Infirmary Physician',
  ...over,
});

/* ---------- visit history for each account ---------- */

const SAMPLE_VISITS = [
  {
    email: 'sofia.ramos@gmail.com',
    base: { idNo: '136482095731', course: 'Grade 10', ageSex: '16 / Female' },
    visits: [
      {
        appt: appt(1766100000101, 'IMS-0301', 'Dec 21, 2026', '10:00 AM', 'Dental Service - Simple Oral Restoration (Dental Filling)', 'Confirmed', 'Filling for the cavity on my lower left molar.'),
      },
      {
        appt: appt(1766100000102, 'IMS-0302', 'Dec 8, 2026', '9:00 AM', 'Medical Consultation', 'Completed', 'Fever and sore throat for 2 days.'),
        form: {
          complaint: 'Fever and sore throat for 2 days',
          height: '158 cm', temp: '38.4 °C', weight: '47 kg', pulse: '96 bpm', bp: '100/70 mmHg', o2: '98%',
          heent: 'Throat is red with mild tonsillar swelling',
          diagnosis: 'Acute Pharyngitis', category: 'respiratory',
          medicines: 'Paracetamol 250 mg/5 mL, 10 mL every 6 hours as needed for fever (3 days)',
          treatment: 'Rest, increase fluid intake, and gargle with warm salt water. Return if the fever lasts more than 3 days.',
          remarks: 'Advised to stay home from school for 2 days.',
        },
      },
      {
        appt: appt(1766100000103, 'IMS-0303', 'Nov 12, 2026', '2:00 PM', 'Follow-up Check-up', 'Cancelled', 'Follow-up for my headache.', {
          previousVisit: 'Sep 17, 2026 - Medical Consultation',
        }),
      },
      {
        appt: appt(1766100000104, 'IMS-0304', 'Oct 21, 2026', '2:00 PM', 'Dental Service - Mild Oral Prophylaxis', 'Completed', 'Teeth cleaning.'),
        form: {
          complaint: 'Routine teeth cleaning',
          height: '157 cm', temp: '36.6 °C', weight: '46 kg', pulse: '82 bpm', bp: '100/65 mmHg', o2: '99%',
          diagnosis: 'Dental plaque and calculus', category: 'dental',
          noMedication: true,
          treatment: 'Oral prophylaxis done. Advised to brush twice a day and floss daily.',
        },
      },
      {
        appt: appt(1766100000105, 'IMS-0305', 'Sep 17, 2026', '10:00 AM', 'Medical Consultation', 'Completed', 'Headache and dizziness since this morning.'),
        form: {
          complaint: 'Headache and dizziness since this morning',
          height: '157 cm', temp: '36.8 °C', weight: '46 kg', pulse: '88 bpm', bp: '100/70 mmHg', o2: '99%',
          diagnosis: 'Tension Headache', category: 'primary',
          medicines: 'Paracetamol 500 mg, 1 tablet every 6 hours as needed (2 days)',
          treatment: 'Rest in a quiet room and drink enough water. Avoid skipping meals.',
        },
      },
    ],
  },
  {
    email: 'roberto.mendoza@msunaawan.edu.ph',
    base: { idNo: 'E-01025', course: 'Registrar', ageSex: '41 / Male' },
    visits: [
      {
        appt: appt(1766100000201, 'IMS-0311', 'Dec 21, 2026', '9:00 AM', 'Medical Consultation', 'Pending', 'Monthly blood pressure monitoring.'),
      },
      {
        appt: appt(1766100000202, 'IMS-0312', 'Nov 24, 2026', '1:00 PM', 'Dental Service - Simple Tooth Extraction', 'Completed', 'Toothache on the lower right side.'),
        form: {
          complaint: 'Toothache on the lower right side',
          height: '170 cm', temp: '36.7 °C', weight: '74 kg', pulse: '78 bpm', bp: '130/85 mmHg', o2: '98%',
          diagnosis: 'Non-restorable lower right molar', category: 'dental',
          medicines: 'Mefenamic acid 500 mg, 1 capsule every 8 hours after meals (3 days)',
          treatment: 'Simple tooth extraction done. Bite on gauze for 30 minutes and avoid hot food for 24 hours.',
        },
      },
      {
        appt: appt(1766100000203, 'IMS-0313', 'Nov 5, 2026', '10:00 AM', 'Medical Consultation', 'No-Show', 'Cough and colds.', {
          noShowReason: 'Did not arrive at the scheduled time.',
        }),
      },
      {
        appt: appt(1766100000204, 'IMS-0314', 'Oct 6, 2026', '9:00 AM', 'Follow-up Check-up', 'Completed', 'Follow-up for my back pain.', {
          previousVisit: 'Sep 24, 2026 - Medical Consultation',
        }),
        form: {
          complaint: 'Follow-up for lower back pain',
          height: '170 cm', temp: '36.6 °C', weight: '74 kg', pulse: '76 bpm', bp: '128/84 mmHg', o2: '98%',
          extremities: 'Full range of motion, mild tenderness on the lower back',
          diagnosis: 'Lumbar Muscle Strain (improving)', category: 'musculo',
          medicines: 'Continue stretching exercises. Paracetamol only if the pain returns.',
          treatment: 'Avoid heavy lifting for 2 more weeks. Apply a warm compress.',
        },
      },
      {
        appt: appt(1766100000205, 'IMS-0315', 'Sep 24, 2026', '10:00 AM', 'Medical Consultation', 'Completed', 'Lower back pain after lifting boxes.'),
        form: {
          complaint: 'Lower back pain after lifting boxes',
          height: '170 cm', temp: '36.5 °C', weight: '75 kg', pulse: '80 bpm', bp: '134/86 mmHg', o2: '98%',
          extremities: 'Tenderness on the lower back, no numbness',
          diagnosis: 'Lumbar Muscle Strain', category: 'musculo',
          medicines: 'Ibuprofen 400 mg, 1 tablet every 8 hours after meals (5 days)',
          treatment: 'Rest, avoid heavy lifting, and apply a warm compress. Follow up in 2 weeks.',
          remarks: 'Patient has hypertension. Advised to take his maintenance medicine daily.',
        },
      },
    ],
  },
  {
    email: 'elena.navarro@gmail.com',
    base: { idNo: 'O-00112', course: '—', ageSex: '36 / Female' },
    visits: [
      {
        appt: appt(1766100000301, 'IMS-0321', 'Dec 29, 2026', '2:00 PM', 'Medical Consultation', 'Confirmed', 'Blood pressure check.'),
      },
      {
        appt: appt(1766100000302, 'IMS-0322', 'Dec 8, 2026', '3:00 PM', 'Follow-up Check-up', 'Completed', 'Follow-up for my blood pressure.', {
          previousVisit: 'Nov 12, 2026 - Medical Consultation',
        }),
        form: {
          complaint: 'Follow-up for elevated blood pressure',
          height: '160 cm', temp: '36.6 °C', weight: '58 kg', pulse: '74 bpm', bp: '118/76 mmHg', o2: '99%',
          diagnosis: 'Elevated Blood Pressure (resolved)', category: 'primary',
          noMedication: true,
          treatment: 'Blood pressure is back to normal. Continue a low-salt diet and regular exercise.',
        },
      },
      {
        appt: appt(1766100000303, 'IMS-0323', 'Nov 12, 2026', '9:00 AM', 'Medical Consultation', 'Completed', 'Headache and a high reading at home.'),
        form: {
          complaint: 'Headache and a high blood pressure reading at home',
          height: '160 cm', temp: '36.7 °C', weight: '59 kg', pulse: '84 bpm', bp: '142/92 mmHg', o2: '98%',
          diagnosis: 'Elevated Blood Pressure', category: 'primary',
          medicines: 'Paracetamol 500 mg, 1 tablet as needed for headache',
          treatment: 'Reduce salt intake, rest, and monitor blood pressure daily. Follow up in 3 weeks.',
        },
      },
      {
        appt: appt(1766100000304, 'IMS-0324', 'Oct 21, 2026', '11:00 AM', 'Medical Consultation', 'Completed', 'Cough and colds for a week.'),
        form: {
          complaint: 'Cough and colds for 1 week',
          height: '160 cm', temp: '37.2 °C', weight: '59 kg', pulse: '80 bpm', bp: '116/74 mmHg', o2: '97%',
          chest: 'Mild wheezing on both sides',
          diagnosis: 'Acute Bronchitis', category: 'respiratory',
          medicines: 'Ambroxol 30 mg, 1 tablet 3 times a day (5 days)',
          treatment: 'Drink plenty of warm fluids and rest. Return if there is difficulty breathing.',
        },
      },
    ],
  },
];

/* ---------- seeding ---------- */

function readRegistered() {
  try {
    return JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  } catch {
    return [];
  }
}

const isoOf = (a) => {
  const d = new Date(`${a.date} ${a.time}`);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
};

export function seedSamples() {
  try {
    // 1. Accounts (skipped when the email already exists)
    const registered = readRegistered();
    const have = new Set(registered.map((u) => String(u.email).toLowerCase()));
    const fresh = SAMPLE_ACCOUNTS.filter((u) => !have.has(u.email.toLowerCase()));
    if (fresh.length > 0) {
      localStorage.setItem('registeredUsers', JSON.stringify([...registered, ...fresh]));
    }

    // 2. Appointments and consultations (never overwrite what already exists)
    SAMPLE_VISITS.forEach(({ email, base, visits }) => {
      let existing = [];
      try {
        existing = JSON.parse(localStorage.getItem(`appointments:${email}`) || '[]');
      } catch {
        existing = [];
      }
      if (existing.length === 0) saveAppointments(visits.map((v) => v.appt), email);

      visits.forEach(({ appt: a, form }) => {
        if (!form || getConsultation(email, a.id)) return;
        const when = isoOf(a);
        saveConsultation(email, a.id, {
          ...consult(base, form),
          recordedAt: when,
          modifiedAt: when,
          savedAt: when,
        });
      });
    });
  } catch {
    // Storage is not available, so there is nothing to seed.
  }
}