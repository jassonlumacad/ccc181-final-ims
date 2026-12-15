import { useState, useEffect, useRef } from 'react';

export default function SheetPicker({
  title = 'Select',
  placeholder = 'Select an option',
  options = [],
  value = '',
  onChange,
  error,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className="sheet-picker" ref={ref}>
      <button
        type="button"
        className={`input sheet-picker-btn ${error ? 'error' : ''} ${!value ? 'placeholder' : ''}`}
        onClick={() => setOpen(!open)}
      >
        <span>{value || placeholder}</span>
        <span className="sheet-picker-arrow">{open ? '▴' : '▾'}</span>
      </button>

      {open && (
        <div className="sheet-picker-dropdown">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`sheet-picker-option ${value === opt ? 'selected' : ''}`}
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}