import { useRef } from 'react';
import { useReveal } from '../hooks/useReveal';
import { StatsCard } from './StatsCard';
import { TypingTest } from './TypingTest';

export function Monkeytype() {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  return (
    <section id="type" className="shell">
      <h2 className="section-label">
        <span className="num">02</span><span>/ type</span><span className="dash"></span>
        <a href="https://monkeytype.com/profile/joadoumie" target="_blank" rel="noreferrer">monkeytype ↗</a>
      </h2>
      <div className="fade-in" ref={ref}>
        <StatsCard />
        <TypingTest duration={15} />
      </div>
    </section>
  );
}
