import { Navigate } from 'react-router-dom';

// Wrap admin pages with this. Not logged in as an admin? Go to the admin login.
export default function AdminRoute({ children }) {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    // ignore broken data
  }

  if (!user || String(user.role).toLowerCase() !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}