import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Leaderboard } from './Leaderboard';
import { TerminalTakeover } from './TerminalTakeover';
import { type Score, loadBoard, saveBoard } from '../lib/leaderboard';
import { computeConsistency, countCorrect, makeWords } from '../lib/typing';
import { Icon } from './Icon';

export function TypingTest({ duration = 15 }: { duration?: number }) {
  const [text, setText] = useState(() => makeWords(100));
  const [typed, setTyped] = useState('');
  const [start, setStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [board, setBoard] = useState<Score[]>(loadBoard);
  const input = useRef<HTMLInputElement>(null);
  const prompt = useRef<HTMLDivElement>(null);
  const correct = useRef(0);
  const samples = useRef<number[]>([]);
  const refocus = useRef(false);
  const done = elapsed >= duration;

  // Keep one clock running through edits. Sample cumulative WPM once per
  // second and cap elapsed time at the deadline, including after tab switches.
  useEffect(() => {
    if (start === null || done) return;
    const timer = window.setInterval(() => {
      const seconds = Math.min(duration, (performance.now() - start) / 1000);
      const history = samples.current;
      while (history.length < Math.floor(seconds)) {
        history.push(Math.round(correct.current * 12 / (history.length + 1)));
      }
      setElapsed(seconds);
    }, 100);
    return () => window.clearInterval(timer);
  }, [start, duration, done]);

  useLayoutEffect(() => {
    const box = prompt.current;
    if (!box) return;
    if (refocus.current) {
      input.current?.focus({ preventScroll: true });
      refocus.current = false;
    }
    const followCaret = () => {
      const caret = box.querySelector<HTMLElement>('.cur');
      box.scrollTop = caret ? caret.offsetTop - box.clientHeight / 3 : box.scrollHeight;
    };
    followCaret();
    const observer = new ResizeObserver(followCaret);
    observer.observe(box);
    return () => observer.disconnect();
  }, [typed, text, done]);

  // A phone keyboard can shrink the visible viewport after focus has moved.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const keepVisible = () => {
      const box = prompt.current;
      if (!box || document.activeElement !== input.current) return;
      const rect = box.getBoundingClientRect();
      const top = viewport.offsetTop + (document.querySelector('nav')?.clientHeight ?? 0) + 12;
      if (rect.top < top || rect.bottom > viewport.offsetTop + viewport.height) {
        window.scrollBy({ top: rect.top - top, behavior: 'instant' });
      }
    };
    viewport.addEventListener('resize', keepVisible);
    return () => viewport.removeEventListener('resize', keepVisible);
  }, []);

  function update(value: string) {
    const now = performance.now();
    if (start !== null && now - start >= duration * 1000) return;
    if (start === null && value) setStart(now);
    correct.current = countCorrect(text, value);
    setTyped(value);
    if (value.length >= text.length - 100) setText(text + ' ' + makeWords(60));
  }

  const seconds = Math.max(1, elapsed);
  const wpm = Math.round(correct.current * 12 / seconds);
  const acc = typed.length ? Math.round(correct.current / typed.length * 100) : 0;

  function submitScore(name: string) {
    const entry = { name, wpm, acc, when: new Date().toISOString().slice(0, 10) };
    const next = [...board, entry].sort((a, b) => b.wpm - a.wpm).slice(0, 50);
    setBoard(next);
    saveBoard(next);
    setSubmitted(true);
    return next;
  }

  const clearBoard = () => {
    if (!confirm('Clear local leaderboard? (your scores only — joadoumie stays pinned)')) return;
    setBoard([]);
    saveBoard([]);
  };

  function reset(shuffle = false) {
    if (shuffle) setText(makeWords(100));
    setTyped('');
    setStart(null);
    setElapsed(0);
    samples.current = [];
    correct.current = 0;
    setSubmitted(false);
    refocus.current = done;
    input.current?.focus({ preventScroll: true });
  }

  const characters = useMemo(() => Array.from(text, (char, i) => {
    const state = i === typed.length ? 'cur' : i > typed.length ? '' : typed[i] === char ? 'ok' : 'bad';
    return <span key={i} className={state}>{char}</span>;
  }), [text, typed]);

  if (done) {
    return <TerminalTakeover
      finalWpm={wpm}
      finalAcc={acc}
      finalRaw={Math.round(typed.length * 12 / duration)}
      consistency={computeConsistency(samples.current)}
      chars={typed.length}
      elapsed={duration}
      board={board}
      submitted={submitted}
      submitScore={submitScore}
      onRestart={() => reset(true)}
    />;
  }

  return (
    <div className="mt-test">
      <div className="mt-test-head">
        <div><span className="accent">$</span> type <span className="language">--english</span></div>
        <div className="live-stats">
          <span>wpm <b>{start !== null ? wpm : '—'}</b></span>
          <span>acc <b>{start !== null ? acc + '%' : '—'}</b></span>
          <span>time <b>{Math.ceil(duration - elapsed)}s</b></span>
        </div>
      </div>
      <div className="mt-stage">
        <input ref={input} className="mt-input" aria-label={`Type for ${duration} seconds`} aria-describedby="words"
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          onPaste={e => e.preventDefault()} onDrop={e => e.preventDefault()}
          onChange={e => update(e.target.value)} value={typed}
          onFocus={e => {
            e.target.setSelectionRange(typed.length, typed.length);
            e.target.scrollIntoView({ block: 'center' });
          }}
          onSelect={e => {
            const el = e.currentTarget;
            if (el.selectionStart !== typed.length || el.selectionEnd !== typed.length) {
              el.setSelectionRange(typed.length, typed.length);
            }
          }}
        />
        <div id="words" className="mt-prompt" ref={prompt}>
          {characters}
        </div>
      </div>
      <div className="mt-progress" style={{transform: `scaleX(${1 - elapsed / duration})`}}/>
      <div className="mt-controls">
        <button onClick={() => reset()}><Icon name="reset" size={15}/>restart</button>
        <button onClick={() => reset(true)}><Icon name="shuffle" size={15}/>new words</button>
        <button aria-expanded={showBoard} onClick={() => setShowBoard(!showBoard)}>
          <Icon name="trophy" size={15}/>{showBoard ? 'close board' : 'leaderboard'}
        </button>
        <span className="type-hint">tap the words to {start === null ? 'start' : 'resume'}</span>
        <span className="focus-hint">{start === null ? 'timer starts on first key' : 'typing…'}</span>
      </div>
      {showBoard && <Leaderboard board={board} onClear={clearBoard} />}
    </div>
  );
}
