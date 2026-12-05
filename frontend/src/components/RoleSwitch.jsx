import { Link } from 'react-router-dom';
import '../role-switch.css';

// Shows which login you are on and lets you jump to the other one.
// active = 'patient' or 'admin'
export default function RoleSwitch({ active }) {
  return (
    <div className="role-switch" role="tablist" aria-label="Choose login type">
      <Link
        to="/"
        role="tab"
        aria-selected={active === 'patient'}
        className={`role-tab ${active === 'patient' ? 'active' : ''}`}
      >
        Patient
      </Link>
      <Link
        to="/admin/login"
        role="tab"
        aria-selected={active === 'admin'}
        className={`role-tab admin ${active === 'admin' ? 'active' : ''}`}
      >
        Staff / Admin
      </Link>
    </div>
  );
}