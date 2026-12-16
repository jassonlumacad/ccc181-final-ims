const STAFF_ROLES = ['admin', 'doctor', 'dentist', 'nurse', 'clerk'];

/* Staff roles that have their own side. Everyone else on staff uses /admin. */
const OWN_HOME = {
  dentist: '/dentist/dashboard',
  clerk: '/clerk/dashboard',
  nurse: '/nurse/dashboard',
  doctor: '/physician/dashboard',
};

/* Where an account lands after login (and where RoleRoute sends the wrong role) */
export function homeFor(role) {
  const r = String(role).toLowerCase();
  if (OWN_HOME[r]) return OWN_HOME[r];
  return STAFF_ROLES.includes(r) ? '/admin/dashboard' : '/patient/dashboard';
}