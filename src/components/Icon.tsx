const paths = {
  github: <path d="M9 22v-3.5c-3.5 1-4.5-1.5-4.5-1.5-.5-1-1-1.5-2-1.5M15 22v-3.8c0-1.2-.3-2-1-2.5 3.4-.4 7-1.6 7-7a5.5 5.5 0 0 0-1.5-3.8A5.1 5.1 0 0 0 19.3 1S18 1 15.4 2.5a13 13 0 0 0-6.8 0C6 1 4.7 1 4.7 1a5.1 5.1 0 0 0-.2 3.9A5.5 5.5 0 0 0 3 8.7c0 5.4 3.6 6.6 7 7-.7.5-1 1.3-1 2.5"/>,
  keyboard: <path d="M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.5h8"/>,
  book: <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>,
  external: <path d="M5 19 19 5M6 5h13v13"/>,
  down: <path d="M12 3v18m-7-7 7 7 7-7"/>,
  reset: <path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 .8 6"/>,
  sound: <path d="M3 9h4l5-5v16l-5-5H3zM16 8q3 4 0 8M19 5q5 7 0 14"/>,
  mute: <path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>,
  shuffle: <path d="M3 6h3c4 0 8 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"/>,
  trophy: <path d="M6 4h12v5a6 6 0 1 1-12 0zM6 6H2v1q0 5 5 5m11-6h4v1q0 5-5 5m-5 3v5m-5 1h10"/>,
};
export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">{paths[name]}</svg>;
}
