import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './extra.css';
import './register.css';
import App from './App.jsx';
import { LanguageProvider } from './i18n/LanguageContext';
import { seedSamples } from './data/sampleSeed';

// Adds the sample patient accounts and their visit history (only what is missing)
seedSamples();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>
);