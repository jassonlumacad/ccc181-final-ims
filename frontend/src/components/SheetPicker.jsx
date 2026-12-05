import { useState } from 'react';

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function SheetPicker({ title, placeholder, options, value, onChange, error }) {
  const [open, setOpen] = useState(false);

  function choose(item) {
    onChange(item);
    setOpen(false);
  }

  return (
    <div className="sp-wrap">
      <style>{`
        .sp-wrap { position: relative; }
        .sp-btn { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left; cursor: pointer; }
        .sp-btn.placeholder { color: #8a9a92; }

        /* Phone + tablet: bottom sheet */
        .sp-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; }
        .sp-sheet {
          position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
          width: 100%; max-width: 430px; max-height: 80vh; overflow-y: auto;
          background: #fff; border-radius: 20px 20px 0 0; padding: 10px 16px 24px;
          z-index: 201;
        }
        .sp-handle { width: 40px; height: 4px; background: #d4dcd8; border-radius: 4px; margin: 0 auto 12px; }
        .sp-title { font-size: 15px; font-weight: 700; margin: 0 0 12px; }
        .sp-item {
          display: flex; justify-content: space-between; align-items: center; gap: 8px;
          width: 100%; background: #fff; border: 1px solid #cfdad4; border-radius: 10px;
          padding: 12px; margin-bottom: 8px; font-size: 13px; line-height: 1.4;
          text-align: left; color: #1b2a24; cursor: pointer;
        }
        .sp-item.selected { border-color: #1f6b4f; background: #eef6f1; color: #1f6b4f; font-weight: 600; }

        /* Desktop: dropdown list right under the field (like the Figma) */
        @media (min-width: 1024px) {
          .sp-backdrop { background: transparent; }
          .sp-sheet {
            position: absolute; top: calc(100% + 4px); bottom: auto; left: 0; right: 0;
            transform: none; width: 100%; max-width: none; max-height: 260px;
            padding: 0; border-radius: 8px; border: 1px solid #1f6b4f;
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
          }
          .sp-handle, .sp-title { display: none; }
          .sp-item {
            border: 0; border-bottom: 1px solid #eef3f0; border-radius: 0;
            margin: 0; padding: 9px 12px; font-size: 12px;
          }
          .sp-item:last-child { border-bottom: 0; }
          .sp-item:hover { background: #f3f8f5; }
          .sp-item.selected { background: #d6e9de; color: #17483a; }
        }
      `}</style>

      <button
        type="button"
        className={`input sp-btn ${error ? 'error' : ''} ${value ? '' : 'placeholder'}`}
        onClick={() => setOpen(!open)}
      >
        <span>{value || placeholder}</span>
        <Chevron />
      </button>

      {open && (
        <>
          <div className="sp-backdrop" onClick={() => setOpen(false)} />
          <div className="sp-sheet">
            <div className="sp-handle" />
            <h3 className="sp-title">{title}</h3>
            {options.map((item) => (
              <button
                key={item}
                type="button"
                className={`sp-item ${value === item ? 'selected' : ''}`}
                onClick={() => choose(item)}
              >
                <span>{item}</span>
                {value === item && <span>✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}