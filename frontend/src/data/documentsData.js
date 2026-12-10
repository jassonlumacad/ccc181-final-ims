import { currentEmail } from './appointmentStore';
import { getIssuedDocuments } from './issuanceStore';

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

// Documents issued by the admin (Document Issuance page) for this patient's email
function issuedFor(email) {
  const wanted = String(email).toLowerCase();
  if (!wanted) return [];
  return getIssuedDocuments()
    .filter((d) => d.email && d.email.toLowerCase() === wanted)
    .map((d) => ({
      id: `issued-${d.id}`,
      ref: d.ref,
      title: d.type,
      description: d.purpose,
      purpose: d.purpose,
      issued: d.date,
      issuedBy: d.issuedBy,
      body: d.body,
    }));
}

// The demo account keeps its sample documents. Every account also gets the
// documents the admin issued to its email. No documents -> "No documents yet".
export function getDocuments(email = currentEmail()) {
  const issued = issuedFor(email);
  return email === DEMO_EMAIL ? [...issued, ...myDocuments] : issued;
}