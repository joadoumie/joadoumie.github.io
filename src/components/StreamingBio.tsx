import { useEffect, useState } from 'react';
import { HERO_BIO } from '../data/bio';

// Typing tests count five characters per word, including spaces.
const CHAR_MS = 60_000 / (129 * 5);

export function StreamingBio({ auto = false }: { auto?: boolean }) {
  const [length, setLength] = useState(() =>
    auto && matchMedia('(prefers-reduced-motion: reduce)').matches ? HERO_BIO.length : 0
  );
  const playing = length < HERO_BIO.length;

  useEffect(() => {
    if (!playing) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const finish = () => { if (reduced.matches) setLength(HERO_BIO.length); };
    const start = performance.now();
    let timer: number;
    function type() {
      const elapsed = performance.now() - start;
      const count = Math.min(HERO_BIO.length, Math.floor(elapsed / CHAR_MS));
      setLength(count);
      if (count < HERO_BIO.length) timer = window.setTimeout(type, Math.ceil((count + 1) * CHAR_MS - elapsed));
    }
    type();
    reduced.addEventListener('change', finish);
    return () => {
      clearTimeout(timer);
      reduced.removeEventListener('change', finish);
    };
  }, [playing]);

  return <>
    <span aria-hidden="true">{HERO_BIO.slice(0, length)}{playing &&
      <span className="bio-pending">{HERO_BIO.slice(length)}</span>}
    </span>
    <span className="sr-only">{HERO_BIO}</span>
    {auto && <span className="bio-controls">
      <span>{playing ? 'typing' : '↑ typed'} at <a href="#type">129 wpm</a></span>
      <button onClick={() => setLength(playing ? HERO_BIO.length : 0)}>
        {playing ? '[skip]' : '[replay]'}
      </button>
    </span>}
  </>;
}
