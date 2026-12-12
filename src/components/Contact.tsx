import { useRef } from 'react';
import { useReveal } from '../hooks/useReveal';

export function Contact() {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  return (
    <section id="contact" className="shell contact">
      <h2 className="section-label">
        <span className="num">04</span><span>/ contact</span><span className="dash"></span>
      </h2>
      <div className="contact-grid fade-in" ref={ref}>
        <div>
          <h3>let's <span className="accent">talk shop.</span></h3>
          <div className="sub">
            working on a developer tool or a side project? i’d love to hear about it. basketball takes are welcome, too.
          </div>
        </div>
        <div className="contact-links">
          <a href="mailto:jordiadoumie@gmail.com">
            <span className="lbl">email</span><span>jordiadoumie@gmail.com</span><span className="arr">↗</span>
          </a>
          <a href="https://github.com/joadoumie" target="_blank" rel="noreferrer">
            <span className="lbl">github</span><span>joadoumie</span><span className="arr">↗</span>
          </a>
          <a href="https://www.youtube.com/@jordiadoumie1919" target="_blank" rel="noreferrer">
            <span className="lbl">youtube</span><span>@jordiadoumie1919</span><span className="arr">↗</span>
          </a>
          <a href="https://joadoumie.github.io/jordi-rants/" target="_blank" rel="noreferrer">
            <span className="lbl">blog</span><span>jordi rants</span><span className="arr">↗</span>
          </a>
          <a href="https://apps.microsoft.com/detail/9p7xvwkzs7s2" target="_blank" rel="noreferrer">
            <span className="lbl">ms store</span><span>nba cmdpal</span><span className="arr">↗</span>
          </a>
        </div>
      </div>
      <div className="colophon">
        <span>© {new Date().getFullYear()} jordi adoumie</span>
        <a href="#top">back to top ↑</a>
      </div>
    </section>
  );
}
