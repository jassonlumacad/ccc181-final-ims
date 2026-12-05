const KEY = 'adminPasswords';

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

// The saved password for an account, or the default if it was never changed
export function getPassword(email, fallback) {
  return read()[String(email).toLowerCase()] ?? fallback;
}

export function setPassword(email, newPassword) {
  const all = read();
  all[String(email).toLowerCase()] = newPassword;
  localStorage.setItem(KEY, JSON.stringify(all));
}