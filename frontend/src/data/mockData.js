export const users = [
  { email: 'jasson.lumacad@msunaawan.edu.ph', password: 'jassongwapo', role: 'patient', name: 'Jasson Gwapo' },
  { email: 'nurse.admin@msun.edu.ph', password: 'admin123', role: 'admin', name: 'Nurse Admin' },
  {
    name: 'Infirmary Dentist',
    firstName: 'Infirmary',
    lastName: 'Dentist',
    email: 'dentist@msunaawan.edu.ph',
    password: 'Dentist@123',
    role: 'dentist',
    group: 'staff',
    status: 'active',
  },
  {
    name: 'Infirmary Clerk',
    firstName: 'Infirmary',
    lastName: 'Clerk',
    email: 'clerk@msunaawan.edu.ph',
    password: 'Clerk@123',
    role: 'clerk',
    group: 'staff',
    status: 'active',
  },
  {
    name: 'Infirmary Nurse',
    firstName: 'Infirmary',
    lastName: 'Nurse',
    email: 'nurse@msunaawan.edu.ph',
    password: 'Nurse@123',
    role: 'nurse',
    group: 'staff',
    status: 'active',
  },
  {
    name: 'Infirmary Physician',
    firstName: 'Infirmary',
    lastName: 'Physician',
    email: 'physician@msunaawan.edu.ph',
    password: 'Physician@123',
    role: 'doctor',
    group: 'staff',
    status: 'active',
  },
];

export const appointments = [
  { id: 1, patient: 'Juan Dela Cruz', date: 'Nov 18, 2026', time: '9:00 AM', purpose: 'Consultation', status: 'Scheduled' },
  { id: 2, patient: 'Maria Santos', date: 'Nov 18, 2026', time: '10:00 AM', purpose: 'Dental Service', status: 'Scheduled' },
];

export const medicines = [
  { id: 1, name: 'Paracetamol 500mg', dosageForm: 'Tablet', unit: 'tablets', stock: 12, expiry: 'Aug 2027', status: 'Active' },
  { id: 2, name: 'Amoxicillin 500mg', dosageForm: 'Capsule', unit: 'capsules', stock: 80, expiry: 'Mar 2027', status: 'Active' },
];

export const myAppointments = [
  { id: 1, ref: 'IMS-0142', purpose: 'Medical Consultation', date: 'Dec 2, 2026', time: '9:00 AM', status: 'Confirmed', location: 'MSU at Naawan Infirmary' },
  { id: 2, ref: 'IMS-0138', purpose: 'Dental Service', date: 'Nov 20, 2026', time: '2:00 PM', status: 'Completed', location: 'MSU at Naawan Infirmary' },
  { id: 3, ref: 'IMS-0121', purpose: 'Follow-up Check', date: 'Nov 5, 2026', time: '10:00 AM', status: 'Completed', location: 'MSU at Naawan Infirmary' },
];