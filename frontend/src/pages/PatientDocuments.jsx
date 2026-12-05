import { useEffect, useState } from 'react';
import { getDocuments } from '../data/documentsData';

/* Desktop-only styles live here. Phone + tablet keep the card layout. */
const styles = (
  <style>{`
    /* Phone + tablet: card list, stacked modal buttons */
    .doc-table-card { display: none; }
    .doc-actions { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
    .doc-actions .hist-block { margin-top: 0; }

    /* Laptop / desktop (1024px and up) */
    @media (min-width: 1024px) {
      .patient-main .page.doc-page { max-width: none; margin: 0; padding: 24px 16px; }
      .doc-page h2 { font-size: 24px; margin: 0 0 2px; color: #17483a; }
      .doc-page .subtitle-left { font-size: 13px; margin: 0 0 16px; }
      .doc-page .search { max-width: 280px; }

      /* Cards become a table */
      .doc-cards { display: none; }
      .doc-table-card {
        display: block; margin-top: 14px; background: #fff; border: 1px solid #cfdad4;
        border-radius: 12px; overflow: hidden;
      }
      .doc-table { width: 100%; border-collapse: collapse; font-size: 12px; }
      .doc-table th {
        text-align: left; font-weight: 500; font-size: 11px; color: #6b7c74;
        background: #f5f7f6; padding: 12px 16px;
      }
      .doc-table td { padding: 12px 16px; border-top: 1px solid #e5ece8; color: #1b2a24; }
      .doc-row-actions { display: flex; gap: 6px; }
      .doc-table .btn { width: auto; padding: 4px 14px; font-size: 12px; }

      /* Empty states become a white card */
      .doc-empty {
        background: #fff; border: 1px solid #cfdad4; border-radius: 12px;
        padding: 40px 16px; margin-top: 14px;
      }

      /* Pop-ups: left-aligned text, small buttons on the right */
      .hist-overlay .hist-modal { max-width: 460px; padding: 20px 22px; }
      .hist-center { text-align: left; }
      .doc-icon { display: none; }
      .doc-actions { flex-direction: row; justify-content: flex-end; margin-top: 16px; }
      .doc-actions .hist-block { width: auto; padding: 8px 18px; font-size: 13px; }
    }
  `}</style>
);

function patientName() {
  try {
    const u = JSON.parse(localStorage.getItem('user'));
    return u?.name || [u?.firstName, u?.lastName].filter(Boolean).join(' ') || 'the patient';
  } catch {
    return 'the patient';
  }
}

// Opens a clean print page with only the document on it
function printDocument(doc, name) {
  const w = window.open('', '_blank', 'width=700,height=800');
  if (!w) {
    alert('Please allow pop-ups to print this document.');
    return;
  }
  w.document.write(`<html><head><title>${doc.title} - ${doc.ref}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 48px; color: #17231f; }
      h1, h2 { text-align: center; margin: 0; }
      h1 { font-size: 20px; }
      h2 { font-size: 15px; font-weight: normal; margin-bottom: 24px; }
      p { line-height: 1.6; }
      .meta { color: #555; font-size: 13px; margin-top: 32px; }
    </style></head><body>
    <h1>MSU at Naawan Infirmary</h1>
    <h2>${doc.title}</h2>
    <p>${doc.body.replace('{name}', name)}</p>
    <div class="meta">Reference no.: ${doc.ref}<br/>Purpose: ${doc.purpose}<br/>Issued: ${doc.issued}<br/>Issued by: ${doc.issuedBy}</div>
    </body></html>`);
  w.document.close();
  w.focus();
  w.print();
}

// Dark background + white box. Click outside or press Esc to close.
function Overlay({ onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="hist-overlay" onClick={onClose}>
      <div className="hist-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function ViewModal({ doc, name, onClose, onPrint }) {
  return (
    <Overlay onClose={onClose}>
      <div className="hist-modal-head">
        <h3>{doc.title}</h3>
        <button className="hist-x" onClick={onClose} aria-label="Close">×</button>
      </div>
      <p className="muted-small">{doc.ref} · Issued {doc.issued}</p>

      <div className="doc-paper">
        <strong>MSU at Naawan Infirmary</strong>
        <span className="muted-small">{doc.title}</span>
        <hr />
        <p>{doc.body.replace('{name}', name)}</p>
        <div className="muted-small">
          <div>Purpose: {doc.purpose}</div>
          <div>Issued by: {doc.issuedBy}</div>
        </div>
      </div>

      <div className="doc-actions">
        <button className="btn btn-outline hist-block" onClick={onClose}>Close</button>
        <button className="btn btn-primary hist-block" onClick={onPrint}>Print</button>
      </div>
    </Overlay>
  );
}

function PrintModal({ doc, onCancel, onConfirm }) {
  const rows = [
    ['Document', doc.title],
    ['Reference no.', doc.ref],
    ['Issued', doc.issued],
    ['Copies', '1'],
  ];
  return (
    <Overlay onClose={onCancel}>
      <div className="empty-icon doc-icon">📄</div>
      <h3 className="hist-center">Print Document</h3>
      <p className="muted-small hist-center">Review the document details before printing.</p>

      <div className="hist-rows">
        {rows.map(([label, value]) => (
          <div key={label} className="hist-row">
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="doc-actions">
        <button className="btn btn-outline hist-block" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary hist-block" onClick={onConfirm}>Print</button>
      </div>
    </Overlay>
  );
}

export default function PatientDocuments() {
  const [documents] = useState(() => getDocuments());
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState(null);
  const [printing, setPrinting] = useState(null);
  const name = patientName();

  const q = search.trim().toLowerCase();
  const list = documents.filter(
    (d) => !q || [d.title, d.description, d.ref].some((f) => f.toLowerCase().includes(q))
  );

  function confirmPrint() {
    printDocument(printing, name);
    setPrinting(null);
  }

  return (
    <>
      {styles}
      <div className="page doc-page">
        <h2>Medical Documents</h2>
        <p className="subtitle-left">Issued to you by the infirmary</p>

        {documents.length === 0 ? (
          // Screen: no documents issued
          <div className="empty doc-empty">
            <div className="empty-icon">🔍</div>
            <strong>No documents yet</strong>
            <p className="muted-small">No medical documents have been issued to your account.</p>
          </div>
        ) : (
          <>
            <input
              className="search"
              type="search"
              placeholder="Search document"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {list.length === 0 ? (
              // Screen: search with no match
              <div className="empty doc-empty">
                <div className="empty-icon">🔍</div>
                <strong>No documents found</strong>
                <p className="muted-small">
                  No medical documents match your search. Try checking your spelling or using a different keyword.
                </p>
              </div>
            ) : (
              <>
                {/* Phone + tablet: cards */}
                <div className="doc-cards">
                  {list.map((d) => (
                    <div key={d.id} className="card">
                      <div className="card-row">
                        <strong>{d.title}</strong>
                        <span className="muted-small">{d.ref}</span>
                      </div>
                      <div className="muted-small">{d.description}</div>
                      <div className="muted-small">Issued {d.issued}</div>

                      <div className="btn-pair">
                        <button className="btn btn-outline" onClick={() => setViewing(d)}>View</button>
                        <button className="btn btn-outline" onClick={() => setPrinting(d)}>Print</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop: table */}
                <div className="doc-table-card">
                  <table className="doc-table">
                    <thead>
                      <tr>
                        <th>Document</th>
                        <th>Reference</th>
                        <th>Purpose</th>
                        <th>Issued</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((d) => (
                        <tr key={d.id}>
                          <td>{d.title}</td>
                          <td>{d.ref}</td>
                          <td>{d.description}</td>
                          <td>Issued {d.issued}</td>
                          <td>
                            <div className="doc-row-actions">
                              <button className="btn btn-outline" onClick={() => setViewing(d)}>View</button>
                              <button className="btn btn-outline" onClick={() => setPrinting(d)}>Print</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {viewing && (
          <ViewModal
            doc={viewing}
            name={name}
            onClose={() => setViewing(null)}
            onPrint={() => { setPrinting(viewing); setViewing(null); }}
          />
        )}
        {printing && (
          <PrintModal doc={printing} onCancel={() => setPrinting(null)} onConfirm={confirmPrint} />
        )}
      </div>
    </>
  );
}