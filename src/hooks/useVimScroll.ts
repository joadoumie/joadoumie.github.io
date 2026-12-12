import { useEffect } from 'react';

export function useVimScroll(step = 0.7) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'j' && e.key !== 'k') return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable], dialog')) return;
      e.preventDefault();
      const dy = window.innerHeight * step;
      window.scrollBy({ top: e.key === 'j' ? dy : -dy });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);
}
