// Run from the frontend folder:  node add-dentist-notifications.mjs
import fs from 'node:fs';

const out = {};
const crlf = {};
function load(f) {
  if (!(f in out)) {
    const s = fs.readFileSync(f, 'utf8');
    crlf[f] = s.includes('\r\n');
    out[f] = s.replace(/\r\n/g, '\n');
  }
  return out[f];
}
function rep(f, find, put) {
  const parts = load(f).split(find);
  if (parts.length !== 2) throw new Error(`Nothing changed. Could not find one match in ${f}: ${find.trim()}`);
  out[f] = parts.join(put);
}
const add = (f, text) => { out[f] = load(f) + text; };

const store = 'src/data/appointmentStore.js';
if (load(store).includes('seenKey(role)')) throw new Error('Already applied.');
rep(store, "const SEEN_KEY = 'nurseSeenAppointments';", "const seenKey = (role) => `${role}SeenAppointments`;");
rep(store, 'function readSeen() {', 'function readSeen(role) {');
rep(store, 'localStorage.getItem(SEEN_KEY)', 'localStorage.getItem(seenKey(role))');
rep(store, 'export function getNewAppointmentKeys() {', "export function getNewAppointmentKeys(role = 'nurse') {");
rep(store, 'const seen = readSeen();', 'const seen = readSeen(role);');
rep(store, 'localStorage.setItem(SEEN_KEY, JSON.stringify(all.map(apptKey)));', 'localStorage.setItem(seenKey(role), JSON.stringify(all.map(apptKey)));');
rep(store, "a.status !== 'Completed')\n", "a.status !== 'Completed')\n      .filter((a) => role !== 'dentist' || String(a.purpose).startsWith('Dental'))\n");
rep(store, 'export function markAppointmentSeen(email, id) {', "export function markAppointmentSeen(email, id, role = 'nurse') {");
rep(store, 'if (getNewAppointmentKeys().has(key)) {', 'if (getNewAppointmentKeys(role).has(key)) {');
rep(store, 'localStorage.setItem(SEEN_KEY, JSON.stringify([...readSeen(), key]));', 'localStorage.setItem(seenKey(role), JSON.stringify([...readSeen(role), key]));');

const layout = 'src/components/StaffLayout.jsx';
rep(layout, "if (role !== 'nurse' || !openedId) return;", "if (!['nurse', 'dentist'].includes(role) || !openedId) return;");
rep(layout, 'markAppointmentSeen(openedEmail, openedId);', 'markAppointmentSeen(openedEmail, openedId, role);');
rep(layout, "const newCount = role === 'nurse' ? getNewAppointmentKeys().size : 0;", "const newCount = ['nurse', 'dentist'].includes(role) ? getNewAppointmentKeys(role).size : 0;");

const page = 'src/pages/DentistAppointments.jsx';
rep(page, 'import { fromISODate }', 'import { fromISODate, getNewAppointmentKeys, apptKey }');
rep(page, "import { tPurpose, tStatus, tDate } from '../i18n/helpers';", "import { tPurpose, tStatus, tDate } from '../i18n/helpers';\nimport '../nurse.css';");
rep(page, '  const [page, setPage] = useState(1);\n', "  const [page, setPage] = useState(1);\n  const [newOnly, setNewOnly] = useState(false);\n  const newKeys = getNewAppointmentKeys('dentist');\n");
rep(page, '      return true;\n', '      if (newOnly && !newKeys.has(apptKey(a))) return false;\n      return true;\n');
rep(page, '      <div className="dn-filters">\n', `      <div className="dn-filters">
        {(newKeys.size > 0 || newOnly) && (
          <button
            type="button"
            className={\`ph-tab \${newOnly ? 'active' : ''}\`}
            aria-pressed={newOnly}
            onClick={() => {
              setNewOnly((v) => !v);
              setPage(1);
            }}
          >
            {t('nu.new')} ({newKeys.size})
          </button>
        )}
`);
rep(page, '<strong>{nameOf(acc, a.email)}</strong>\n', `<strong>
                  {nameOf(acc, a.email)}
                  {newKeys.has(apptKey(a)) && <span className="nu-new">{t('nu.new')}</span>}
                </strong>
`);

// Write only after every change above has succeeded
for (const [f, s] of Object.entries(out)) fs.writeFileSync(f, crlf[f] ? s.replace(/\n/g, '\r\n') : s);
console.log('Done. Updated:\n' + Object.keys(out).join('\n'));