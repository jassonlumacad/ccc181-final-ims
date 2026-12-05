import logo from '../assets/logo.jpg';

export default function Header({ onHelp }) {
  return (
    <header className="app-header">
      <img src={logo} alt="Logo" className="header-logo" />
      {onHelp && <button className="header-link" onClick={onHelp}>Help</button>}
    </header>
  );
}