import logo from '../assets/logo.jpg';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';

export default function Header({ onHelp }) {
  const { t } = useLanguage();

  return (
    <header className="app-header">
      <img src={logo} alt="Logo" className="header-logo" />
      <div className="app-header-right">
        <LanguageSwitcher />
        {onHelp && <button className="header-link" onClick={onHelp}>{t('common.help')}</button>}
      </div>
    </header>
  );
}