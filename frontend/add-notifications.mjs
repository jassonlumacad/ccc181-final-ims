// Run from the frontend folder:  node add-notifications.mjs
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
if (load(store).includes('nurseSeenAppointments')) throw new Error('Already applied.');
add(store, `

/* ===== Nurse: new appointment notifications ===== */
const SEEN_KEY = 'nurseSeenAppointments';

export const apptKey = (a) => \`\${a.email}:\${a.id}\`;

function readSeen() {
  try {
    const list = JSON.parse(localStorage.getItem(SEEN_KEY));
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}

// Bookings the nurse hasn't opened yet
export function getNewAppointmentKeys() {
  const all = getAllAppointments();
  const seen = readSeen();
  if (!seen) {
    // First run: treat the existing appointments as already seen
    localStorage.setItem(SEEN_KEY, JSON.stringify(all.map(apptKey)));
    return new Set();
  }
  const seenSet = new Set(seen);
  return new Set(
    all
      .filter((a) => !a.walkIn && a.status !== 'Cancelled' && a.status !== 'Completed')
      .map(apptKey)
      .filter((k) => !seenSet.has(k))
  );
}

export function markAppointmentSeen(email, id) {
  const key = apptKey({ email, id });
  if (getNewAppointmentKeys().has(key)) {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...readSeen(), key]));
  }
}
`);

const layout = 'src/components/StaffLayout.jsx';
rep(layout, 'Outlet, useNavigate }', 'Outlet, useNavigate, useMatch }');
rep(layout, "import '../clerk.css';", "import '../clerk.css';\nimport '../nurse.css';\nimport { getNewAppointmentKeys, markAppointmentSeen } from '../data/appointmentStore';");
rep(layout, '  const menuRef = useRef(null);\n', `  const menuRef = useRef(null);
  const [, setTick] = useState(0); // bump to redraw the badge

  // Opening an appointment's details marks it as seen (nurse only)
  const opened = useMatch(\`\${base}/appointments/:email/:id/*\`);
  const openedEmail = opened?.params.email;
  const openedId = opened?.params.id;

  useEffect(() => {
    if (role !== 'nurse' || !openedId) return;
    markAppointmentSeen(openedEmail, openedId);
    setTick((n) => n + 1);
  }, [role, openedEmail, openedId]);

  // Redraw when a booking is made in another tab of this browser
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const newCount = role === 'nurse' ? getNewAppointmentKeys().size : 0;
`);
rep(layout, '                {t(l.key)}\n', `                {t(l.key)}
                {l.key === 'dn.appointments' && newCount > 0 && (
                  <span className="nu-badge">{newCount > 99 ? '99+' : newCount}</span>
                )}
`);

const page = 'src/pages/NurseAppointments.jsx';
rep(page, 'import { getAllAppointments }', 'import { getAllAppointments, getNewAppointmentKeys, apptKey }');
rep(page, "import { tPurpose, tDate } from '../i18n/helpers';", "import { tPurpose, tDate } from '../i18n/helpers';\nimport '../nurse.css';");
rep(page, '  const [page, setPage] = useState(1);\n', '  const [page, setPage] = useState(1);\n  const [newOnly, setNewOnly] = useState(false);\n  const newKeys = getNewAppointmentKeys();\n');
rep(page, '      return true;\n', '      if (newOnly && !newKeys.has(apptKey(a))) return false;\n      return true;\n');
rep(page, '      <div className="dn-listhead">', '      <div className="dn-listhead">'); // check it exists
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

add('src/nurse.css', `

/* ===== New appointment notifications ===== */
.nu-badge {
  margin-left: auto;
  min-width: 20px;
  padding: 0 6px;
  box-sizing: border-box;
  border-radius: 999px;
  background: #c62828;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}
.nu-new {
  display: inline-block;
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 999px;
  background: #fdecec;
  color: #c62828;
  font-size: 11px;
  font-weight: 700;
}
`);

const tr = 'src/i18n/nurseTranslations.js';
rep(tr, "  'nu.today': 'Today',\n", "  'nu.today': 'Today',\n  'nu.new': 'New',\n");
rep(tr, "  'nu.today': 'Ngayon',\n", "  'nu.today': 'Ngayon',\n  'nu.new': 'Bago',\n");

// Write only after every change above has succeeded
for (const [f, s] of Object.entries(out)) fs.writeFileSync(f, crlf[f] ? s.replace(/\n/g, '\r\n') : s);
console.log('Done. Updated:\n' + Object.keys(out).join('\n'));