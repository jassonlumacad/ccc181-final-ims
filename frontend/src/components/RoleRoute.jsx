import { Navigate } from 'react-router-dom';
import { homeFor } from '../data/roleHome';

/* Only accounts with the given role may open the page. Everyone else goes to their own side. */
export default function RoleRoute({ role, children }) {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  if (!user) return <Navigate to="/" replace />;
  if (String(user.role).toLowerCase() === role) return children;
  return <Navigate to={homeFor(user.role)} replace />;
}