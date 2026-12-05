// Demo numbers copied from the Figma.
// Replace these once the Medicine Inventory and Document Issuance pages exist.

export const MEDICINE_STATS = { inStock: 46, lowStock: 5 };

export const DOCUMENTS_ISSUED_THIS_MONTH = 27;

// level: 'out' (red), 'low' (amber), or 'info' (plain)
export const medicineAlerts = [
  { id: 1, name: 'Paracetamol 500mg', note: '12 left', level: 'low' },
  { id: 2, name: 'Amoxicillin 500mg', note: '8 left', level: 'low' },
  { id: 3, name: 'Cetirizine 10mg', note: 'Exp Dec 2026', level: 'info' },
  { id: 4, name: 'Oral Rehydration Salts', note: '0 left', level: 'out' },
];