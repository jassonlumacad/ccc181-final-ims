import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Modal from '../components/Modal';
import Icon from '../components/Icon';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  function handleSubmit(ev) {
    ev.preventDefault();
    setSent(false);
    const value = email.trim();

    if (!value) {
      setError('This field is required.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSent(true);
  }

  return (
    <>
      <style>{`
        .fp-success {
          display: flex; gap: 8px; align-items: flex-start;
          background: #e3f4ea; border: 1px solid #b7e0c7; color: #1f6b4f;
          border-radius: 8px; padding: 10px 12px; font-size: 12px; margin-bottom: 14px; line-height: 1.4;
        }
        .fp-success strong { display: block; font-size: 13px; }
        .fp-next { background: #fff; border: 1px solid #cfdad4; border-radius: 12px; padding: 14px; margin-top: 16px; }
        .fp-next h4 { margin: 0 0 8px; font-size: 13px; }
        .fp-next ul { margin: 0; padding-left: 28px; font-size: 12px; line-height: 1.9; }
        .fp-next p { margin: 8px 0 0; font-size: 11px; color: #6b7c74; }
        .fp-back { display: block; text-align: center; margin-top: 20px; background: none; border: none; width: 100%; cursor: pointer; text-decoration: underline; }
      `}</style>

      <Header onHelp={() => setShowHelp(true)} />
      <div className="page">
        <h1 className="form-title">Forgot Password</h1>
        <p className="form-sub">We will email you recovery instructions.</p>

        {sent && (
          <div className="fp-success">
            <span>✓</span>
            <div>
              <strong>Reset instructions sent.</strong>
              If the email is registered, password reset instructions will be sent to your email address.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label>Registered email *</label>
            <input
              className={`input ${error ? 'error' : ''}`}
              type="email"
              placeholder="e.g. juan@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {error && <div className="field-error">{error}</div>}
          </div>

          <button type="submit" className="btn btn-primary">Send Instructions</button>
        </form>

        <div className="fp-next">
          <h4>What happens next</h4>
          <ul>
            <li>Check your email inbox.</li>
            <li>Open the recovery link.</li>
            <li>Set a new password.</li>
          </ul>
          <p>Link expires after 30 minutes.</p>
        </div>

        <button className="link fp-back" onClick={() => navigate('/')}>Back to Login</button>
      </div>

      {showHelp && (
        <Modal onClose={() => setShowHelp(false)}>
          <div className="modal-head">
            <h3>Help</h3>
            <button className="modal-close" onClick={() => setShowHelp(false)} aria-label="Close">
              <Icon name="x" size={18} />
            </button>
          </div>
          <p className="modal-sub">Quick guide to using IMS.</p>
          <div className="help-row">
            <Icon name="user" size={16} />
            <div><strong>Reset your password</strong>Enter the email you registered with and we will send recovery instructions.</div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowHelp(false)}>
            Got it
          </button>
        </Modal>
      )}
    </>
  );
}