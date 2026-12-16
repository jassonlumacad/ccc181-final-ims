import { Navigate } from 'react-router-dom';

/* Only dentist accounts may open /dentist. Everyone else is sent to their own side. */
export default function DentistRoute({ children }) {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  if (!user) return <Navigate to="/" replace />;

  const role = String(user.role).toLowerCase();
  if (role === 'dentist') return children;

  const staff = ['admin', 'doctor', 'nurse', 'clerk'].includes(role);
  return <Navigate to={staff ? '/admin/dashboard' : '/patient/dashboard'} replace />;
}