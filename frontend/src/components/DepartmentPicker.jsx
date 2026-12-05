import { useState } from 'react';

const departments = {
  'Academic Departments': [
    'Marine Science',
    'Fisheries',
    'Agriculture',
    'Forestry',
    'Environmental Science',
    'Nursing',
    'Education',
    'Business Administration',
    'Hospitality Management',
    'Information Technology',
  ],
  'Administrative Offices': [
    'Office of the Chancellor',
    'Office of the Vice Chancellor for Academic Affairs',
    'Office of the Vice Chancellor for Administration',
    'Human Resource Management Office',
    'Accounting Office',
    'Budget Office',
    "Cashier's Office",
    'Supply and Property Office',
    'Planning and Development Office',
    'ICT / Management Information System Office',
  ],
  'Academic Support & Student Services': [
    "Registrar's Office",
    'Library',
    'Research and Extension Office',
    'Guidance and Counseling Office',
    'Student Affairs Office',
    'Health Services / Clinic',
    'Security Office',
  ],
};

function Chevron({ up }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: up ? 'rotate(180deg)' : 'none', flexShrink: 0 }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function DepartmentPicker({ value, onChange, error }) {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);

  function choose(item) {
    onChange(item);
    setOpen(false);
  }

  return (
    <>
      <style>{`
        .picker-btn { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left; cursor: pointer; }
        .picker-btn.placeholder { color: #8a9a92; }
        .sheet-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; }
        .sheet {
          position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
          width: 100%; max-width: 430px; max-height: 85vh; overflow-y: auto;
          background: #fff; border-radius: 20px 20px 0 0; padding: 10px 16px 24px;
        }
        .sheet-handle { width: 40px; height: 4px; background: #d4dcd8; border-radius: 4px; margin: 0 auto 12px; }
        .sheet-title { font-size: 15px; font-weight: 700; margin: 0 0 12px; }
        .acc { border: 1px solid #cfdad4; border-radius: 12px; margin-bottom: 8px; overflow: hidden; }
        .acc-head {
          display: flex; justify-content: space-between; align-items: center; width: 100%;
          background: #fff; border: none; padding: 12px; font-size: 13px; font-weight: 700;
          color: #1b2a24; cursor: pointer; text-align: left;
        }
        .acc.open .acc-head { background: #eef6f1; color: #1f6b4f; }
        .acc-list { padding: 0 12px 4px; background: #fff; }
        .acc-item {
          display: block; width: 100%; background: none; border: none; border-bottom: 1px solid #e3ebe7;
          padding: 10px 0; font-size: 12px; text-align: left; color: #1b2a24; cursor: pointer;
        }
        .acc-item:last-child { border-bottom: none; }
        .acc-item.selected { color: #1f6b4f; font-weight: 700; }
      `}</style>

      <button
        type="button"
        className={`input picker-btn ${error ? 'error' : ''} ${value ? '' : 'placeholder'}`}
        onClick={() => setOpen(true)}
      >
        <span>{value || 'Select department / office'}</span>
        <Chevron />
      </button>

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <h3 className="sheet-title">Department / Office</h3>

            {Object.entries(departments).map(([group, items]) => {
              const isOpen = openGroup === group;
              return (
                <div key={group} className={`acc ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="acc-head"
                    onClick={() => setOpenGroup(isOpen ? null : group)}
                  >
                    {group}
                    <Chevron up={isOpen} />
                  </button>

                  {isOpen && (
                    <div className="acc-list">
                      {items.map((item, i) => (
                        <button
                          key={item}
                          type="button"
                          className={`acc-item ${value === item ? 'selected' : ''}`}
                          onClick={() => choose(item)}
                        >
                          {i + 1}. {item}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}