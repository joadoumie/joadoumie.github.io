import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

const sections = ['about', 'type', 'projects', 'contact'];

export function Nav() {
  const [active, setActive] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const targets = sections.map(id => document.getElementById(id)!);
    const update = () => {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = targets.filter(el => el.getBoundingClientRect().top < window.innerHeight * 0.32);
      setActive(bottom ? 'contact' : current.pop()?.id ?? '');
    };
    const shortcuts = (e: KeyboardEvent) => {
      if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey ||
          (e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return;
      e.preventDefault();
      dialog.current?.showModal();
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('keydown', shortcuts);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('keydown', shortcuts);
    };
  }, []);

  return (
    <nav className="nav" aria-label="Main">
      <div className="shell nav-inner">
        <a className="nav-mark" href="#top" aria-label="Jordi Adoumie, back to top">
          <span aria-hidden="true">&gt;<b>_</b></span>jordi<span className="surname">.adoumie</span>
        </a>
        <div className="nav-links">
          {sections.map((id, i) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
              <span className="num">0{i+1}</span>{id}
            </a>
          ))}
          <button className="shortcuts" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)" onClick={() => dialog.current?.showModal()}>
            <Icon name="keyboard" size={20} />
          </button>
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby="shortcuts-title" onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <form method="dialog">
          <h2 id="shortcuts-title">keyboard shortcuts <button aria-label="close">×</button></h2>
          <p><kbd>j</kbd> <kbd>k</kbd> scroll down / up</p>
          <p><kbd>tab</kbd> focus the court or test</p>
          <p><kbd>←</kbd> <kbd>→</kbd> move on the court</p>
          <p><kbd>space</kbd> hold & release to shoot</p>
          <p><kbd>esc</kbd> cancel shot / close</p>
          <p><kbd>?</kbd> show shortcuts</p>
        </form>
      </dialog>
    </nav>
  );
}
