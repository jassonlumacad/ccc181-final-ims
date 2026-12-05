import { currentEmail } from './appointmentStore';

const DEMO_EMAIL = 'jasson.lumacad@msunaawan.edu.ph';

// {name} is replaced with the logged-in patient's name on the page
export const myDocuments = [
  {
    id: 1,
    ref: 'MSUN-0089',
    title: 'Medical Certificate',
    description: 'Excuse slip (Nov 3-5)',
    purpose: 'Excuse slip',
    issued: 'Nov 04, 2026',
    issuedBy: 'Nurse Admin',
    body: 'This is to certify that {name} was seen and examined at the MSU at Naawan Infirmary and is advised to rest from Nov 3 to Nov 5, 2026.',
  },
  {
    id: 2,
    ref: 'MSUN-0074',
    title: 'Clearance',
    description: 'Field activity',
    purpose: 'Field activity',
    issued: 'Oct 12, 2026',
    issuedBy: 'Nurse Admin',
    body: 'This is to certify that {name} was examined at the MSU at Naawan Infirmary and is medically cleared to join the field activity.',
  },
  {
    id: 3,
    ref: 'MSUN-0061',
    title: 'Excuse Slip',
    description: 'Missed lecture',
    purpose: 'Missed lecture',
    issued: 'Sep 30, 2026',
    issuedBy: 'Nurse Admin',
    body: 'This is to certify that {name} was seen at the MSU at Naawan Infirmary and is excused from the lecture missed on Sep 30, 2026.',
  },
];

// Only the demo account has documents. Everyone else sees "No documents yet".
export function getDocuments(email = currentEmail()) {
  return email === DEMO_EMAIL ? myDocuments : [];
}