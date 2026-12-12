import { useState } from 'react';
import { StreamingBio } from './StreamingBio';

export function StatsCard() {
  const [open, setOpen] = useState(false);

  return <>
    <div className="mt-card">
      <div className="mt-stat"><b>129</b> wpm</div>
      <div className="mt-stat"><b>99</b>% acc</div>
      <div className="mt-meta">
        <strong>my personal best · 30s english</strong>
        <span>131 raw · 99% consistency · 325 / 3 / 0 / 0</span>
      </div>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? '× close replay' : '▷ watch 129 wpm'}
      </button>
    </div>
    {open && <div className="demo"><StreamingBio /></div>}
  </>;
}
