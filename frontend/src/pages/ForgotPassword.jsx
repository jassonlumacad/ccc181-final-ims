import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Modal from '../components/Modal';
import Icon from '../components/Icon';
import EyeIcon from '../components/EyeIcon';
import { users } from '../data/mockData';
import { setPassword } from '../data/authStore';

/* There is no email server yet, so the code is shown on screen for testing.
   Set this to false once real emails are sent. */
const SHOW_DEMO_CODE = true;

const CODE_MINUTES = 10; // how long a code works
const RESEND_SECONDS = 30; // wait before sending another code
const MAX_TRIES = 5; // wrong guesses before the code is cancelled

function readRegistered() {
  try {
    return JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  } catch {
    return [];
  }
}

function isRegistered(email) {
  const wanted = email.toLowerCase();
  return [...users, ...readRegistered()].some((u) => u.email.toLowerCase() === wanted);
}

// Also update accounts created on the Register page, which keep their password in the account itself
function saveNewPassword(email, newPassword) {
  setPassword(email, newPassword);
  const list = readRegistered();
  const next = list.map((u) => (u.email.toLowerCase() === email.toLowerCase() ? { ...u, password: newPassword } : u));
  localStorage.setItem('registeredUsers', JSON.stringify(next));
}

const styles = `
  .fp-page {
    min-height: calc(100vh - 68px); padding: 48px 16px;
    display: flex; justify-content: center; align-items: flex-start;
    background: linear-gradient(180deg, #d4ebdf 0%, #eaf4ee 50%, #f7faf8 100%);
  }
  /* 400px of form + 40px padding on each side, the same form width as the Login page */
  .fp-card {
    width: 100%; max-width: 480px; padding: 36px 40px; box-sizing: border-box;
    background: #fff; border: 1px solid #e3ece7; border-radius: 20px;
    box-shadow: 0 10px 30px rgba(23, 72, 58, 0.08); color: #1b2a24;
  }
  .fp-card h1 { margin: 0 0 8px; font-size: 28px; line-height: 1.2; color: #17483a; }
  .fp-sub { margin: 0 0 24px; font-size: 14px; line-height: 1.5; color: #5f7068; }
  .fp-field { margin-bottom: 16px; }
  .fp-field label { display: block; margin-bottom: 6px; font-size: 14px; font-weight: 600; }
  .fp-req { color: #c0392b; }
  .fp-hint { margin: 6px 0 0; font-size: 12px; color: #5f7068; }
  .fp-row { display: flex; gap: 12px; }
  .fp-wrap { position: relative; flex: 1; }
  .fp-input {
    width: 100%; height: 48px; padding: 0 14px; box-sizing: border-box;
    font: inherit; font-size: 15px; color: inherit; background: #fff;
    border: 1px solid #d3e0d9; border-radius: 10px;
  }
  .fp-input:focus { outline: none; border-color: #1f6b4f; box-shadow: 0 0 0 4px rgba(31, 107, 79, 0.15); }
  .fp-input.error { border-color: #c0392b; background: #fdf3f1; }
  .fp-input:disabled { background: #eef3f0; color: #5f7068; padding-right: 44px; }
  .fp-icon, .fp-eye { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: #5f7068; display: flex; }
  .fp-eye { right: 6px; width: 36px; height: 36px; align-items: center; justify-content: center; background: none; border: 0; border-radius: 8px; cursor: pointer; }
  .fp-error { display: flex; gap: 6px; align-items: center; margin-top: 6px; font-size: 12px; font-weight: 600; color: #c0392b; }
  .fp-ok { display: flex; gap: 6px; align-items: center; margin: -6px 0 16px; font-size: 12px; font-weight: 600; color: #1f6b4f; }
  .fp-demo { margin: 0 0 16px; padding: 10px 12px; border-radius: 8px; background: #fff7e0; border: 1px solid #f0d58a; font-size: 12px; color: #7a5a00; }
  .fp-btn {
    width: 100%; height: 48px; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer;
    color: #fff; background: #17483a; border: 1px solid #17483a; border-radius: 10px;
  }
  .fp-btn:hover { background: #0f3a2d; }
  .fp-btn.small { width: auto; padding: 0 18px; color: #1f6b4f; background: #fff; border-color: #1f6b4f; }
  .fp-btn.small:hover { background: #eef6f1; }
  .fp-btn:disabled { color: #fff; background: #9db8ab; border-color: #9db8ab; cursor: default; }
  .fp-link { display: block; margin: 20px auto 0; background: none; border: 0; font: inherit; font-size: 14px; font-weight: 600; color: #1f6b4f; text-decoration: underline; cursor: pointer; }
  .fp-done { text-align: center; }
  .fp-check { width: 56px; height: 56px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #dcefe5; color: #1f6b4f; }
  @media (max-width: 520px) { .fp-page { padding: 24px 14px; } .fp-card { padding: 24px 20px; } .fp-btn.small { padding: 0 14px; font-size: 13px; } }
`;

const ErrorLine = ({ children }) => (
  <div className="fp-error" role="alert">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" />
    </svg>
    {children}
  </div>
);

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email'); // email | password | done
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [sent, setSent] = useState(false); // code was requested, email is now locked
  const [issued, setIssued] = useState(null); // { code, expires, tries } or null when the email is not registered
  const [cooldown, setCooldown] = useState(0);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState({});
  const [pwError, setPwError] = useState({});
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  function sendCode() {
    const value = email.trim();
    if (!value) return setEmailError('This field is required.');
    if (!/^\S+@\S+\.\S+$/.test(value)) return setEmailError('Please enter a valid email address.');
    setEmailError('');

    // Same screen whether or not the email exists, so nobody can check who has an account
    if (isRegistered(value)) {
      const newCode = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
      setIssued({ code: newCode, expires: Date.now() + CODE_MINUTES * 60000, tries: 0 });
      console.info('IMS demo verification code:', newCode);
    } else {
      setIssued(null);
    }
    setSent(true);
    setCode('');
    setCodeError('');
    setCooldown(RESEND_SECONDS);
  }

  function useAnotherEmail() {
    setSent(false);
    setIssued(null);
    setCode('');
    setCodeError('');
    setCooldown(0);
  }

  function verify(ev) {
    ev.preventDefault();
    if (!sent) return sendCode();
    if (!code.trim()) return setCodeError('Enter the verification code.');

    const valid = issued && Date.now() < issued.expires && code.trim() === issued.code;
    if (valid) {
      setCodeError('');
      setStep('password');
      return;
    }
    if (issued) {
      const tries = issued.tries + 1;
      setIssued(tries >= MAX_TRIES ? null : { ...issued, tries });
    }
    setCodeError('Incorrect or expired code. Please try again.');
  }

  function resetPassword(ev) {
    ev.preventDefault();
    const e = {};
    if (!pw) e.pw = 'This field is required.';
    else if (pw.length < 8) e.pw = 'Password must be at least 8 characters long.';
    if (!confirm) e.confirm = 'This field is required.';
    else if (confirm !== pw) e.confirm = 'Passwords do not match.';
    setPwError(e);
    if (Object.keys(e).length) return;

    saveNewPassword(email.trim(), pw);
    setIssued(null);
    setStep('done');
  }

  const passwordField = (name, label, value, setValue, placeholder) => (
    <div className="fp-field">
      <label htmlFor={`fp-${name}`}>{label} <span className="fp-req">*</span></label>
      <div className="fp-wrap">
        <input
          id={`fp-${name}`}
          className={`fp-input ${pwError[name] ? 'error' : ''}`}
          type={showPw[name] ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder={placeholder}
          value={value}
          onChange={(e) => { setValue(e.target.value); setPwError((x) => ({ ...x, [name]: '' })); }}
        />
        <button
          type="button"
          className="fp-eye"
          onClick={() => setShowPw((s) => ({ ...s, [name]: !s[name] }))}
          aria-label={showPw[name] ? 'Hide password' : 'Show password'}
        >
          <EyeIcon off={!!showPw[name]} />
        </button>
      </div>
      {pwError[name] && <ErrorLine>{pwError[name]}</ErrorLine>}
    </div>
  );

  return (
    <>
      <style>{styles}</style>
      <Header onHelp={() => setShowHelp(true)} />

      <div className="fp-page">
        <div className="fp-card">
          {step === 'email' && (
            <form onSubmit={verify} noValidate>
              <h1>Forgot Password</h1>
              <p className="fp-sub">Enter your registered email and we'll send you a verification code.</p>

              <div className="fp-field">
                <label htmlFor="fp-email">Registered email <span className="fp-req">*</span></label>
                <div className="fp-wrap">
                  <input
                    id="fp-email"
                    className={`fp-input ${emailError ? 'error' : ''}`}
                    type="email"
                    placeholder="e.g. juan@gmail.com"
                    value={email}
                    disabled={sent}
                    onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                  />
                  {sent && <span className="fp-icon"><Icon name="lock" size={16} /></span>}
                </div>
                {emailError && <ErrorLine>{emailError}</ErrorLine>}
                <p className="fp-hint">If this is a registered email, we will send you a verification code.</p>
              </div>

              <div className="fp-field">
                <label htmlFor="fp-code">Verification Code <span className="fp-req">*</span></label>
                <div className="fp-row">
                  <div className="fp-wrap">
                    <input
                      id="fp-code"
                      className={`fp-input ${codeError ? 'error' : ''}`}
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="one-time-code"
                      placeholder="Enter the code from your email"
                      value={code}
                      disabled={!sent}
                      onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setCodeError(''); }}
                    />
                  </div>
                  <button type="button" className="fp-btn small" onClick={sendCode} disabled={cooldown > 0 || !email.trim()}>
                    {cooldown > 0 ? `Resend (${cooldown}s)` : sent ? 'Resend Code' : 'Send Code'}
                  </button>
                </div>
                {codeError && <ErrorLine>{codeError}</ErrorLine>}
              </div>

              {sent && !codeError && (
                <div className="fp-ok">✓ Verification code sent. Check your email inbox.</div>
              )}
              {sent && SHOW_DEMO_CODE && issued && (
                <div className="fp-demo">Demo only (no email server yet): your code is <strong>{issued.code}</strong></div>
              )}

              <button type="submit" className="fp-btn" disabled={!sent}>Verify Code</button>
              {sent && (
                <button type="button" className="fp-link" onClick={useAnotherEmail}>Use a different email</button>
              )}
              <button type="button" className="fp-link" onClick={() => navigate('/')}>Back to Login</button>
            </form>
          )}

          {step === 'password' && (
            <form onSubmit={resetPassword} noValidate>
              <h1>Create New Password</h1>
              <p className="fp-sub">Choose a new password for {email.trim()}.</p>
              {passwordField('pw', 'New Password', pw, setPw, 'Enter new password')}
              {passwordField('confirm', 'Confirm New Password', confirm, setConfirm, 'Confirm new password')}
              <p className="fp-hint" style={{ margin: '-4px 0 16px' }}>Password must be at least 8 characters long.</p>
              <button type="submit" className="fp-btn">Reset Password</button>
              <button type="button" className="fp-link" onClick={() => navigate('/')}>Back to Login</button>
            </form>
          )}

          {step === 'done' && (
            <div className="fp-done">
              <div className="fp-check">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
              </div>
              <h1>Password Reset</h1>
              <p className="fp-sub">Your password has been updated.<br />You can now log in with your new password.</p>
              <button type="button" className="fp-btn" onClick={() => navigate('/')}>Back to Login</button>
            </div>
          )}
        </div>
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
            <div><strong>Reset your password</strong>Enter your registered email, get a verification code, then create a new password.</div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowHelp(false)}>
            Got it
          </button>
        </Modal>
      )}
    </>
  );
}