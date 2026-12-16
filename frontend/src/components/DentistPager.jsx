import { useLanguage } from '../i18n/LanguageContext';

export default function DentistPager({ page, pages, onPage }) {
  const { t } = useLanguage();
  if (pages <= 1) return null;

  // 1 ... current-1 current current+1 ... last
  const items = [];
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 1) items.push(n);
    else if (items[items.length - 1] !== '…') items.push('…');
  }

  return (
    <div className="dn-pager">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label={t('hist.prev')}>‹</button>
      {items.map((n, i) =>
        n === '…' ? (
          <span key={`gap-${i}`}>…</span>
        ) : (
          <button key={n} type="button" className={n === page ? 'cur' : ''} onClick={() => onPage(n)}>
            {n}
          </button>
        )
      )}
      <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label={t('hist.next')}>›</button>
    </div>
  );
}