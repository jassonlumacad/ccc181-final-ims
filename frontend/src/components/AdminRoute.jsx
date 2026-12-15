import { Navigate } from 'react-router-dom';

const STAFF_ROLES = ['admin', 'doctor', 'dentist', 'nurse', 'clerk'];

// Wrap admin pages with this. Only staff roles may enter.
export default function AdminRoute({ children }) {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    // ignore broken data
  }

  // Not logged in: go to the welcome page
  if (!user) return <Navigate to="/" replace />;

  // Logged in but not staff (a patient): go to the patient dashboard
  if (!STAFF_ROLES.includes(String(user.role).toLowerCase())) {
    return <Navigate to="/patient/dashboard" replace />;
  }

  // Staff account that has not been approved yet
  if (user.status === 'pending') return <Navigate to="/" replace />;

  return children;
}