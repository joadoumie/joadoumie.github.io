import { useEffect, useMemo, useRef, useState } from 'react';
import type { Score } from '../lib/leaderboard';
import { PINNED } from '../lib/leaderboard';

type Verdict = 'BEAT_HOST' | 'FAST' | 'OK' | 'SLOW';
type VerdictClass = 'ok' | 'warn' | 'dim';

type ScriptEntry =
  | { kind: 'cmd'; text: string }
  | { kind: 'kv'; lines: Array<[string, string]> }
  | { kind: 'json'; data: Array<[string, string | number, 'num' | 'str' | 'verdict']>; verdictClass: VerdictClass }
  | { kind: 'lb'; rows: Score[] }
  | { kind: 'hint' }
  | { kind: 'out'; text: string }
  | { kind: 'ok'; text: string }
  | { kind: 'err'; text: string }
  | { kind: 'help' };

type Props = {
  finalWpm: number;
  finalAcc: number;
  finalRaw: number;
  consistency: number;
  chars: number;
  elapsed: number;
  board: Score[];
  submitted: boolean;
  submitScore: (name: string) => Score[];
  onRestart: () => void;
};

export function TerminalTakeover({
  finalWpm,
  finalAcc,
  finalRaw,
  consistency,
  chars,
  elapsed,
  board,
  submitted,
  submitScore,
  onRestart,
}: Props) {
  const rows = useMemo(() => topRows(board), [board]);

  const verdict: Verdict =
    finalWpm > PINNED.wpm ? 'BEAT_HOST' : finalWpm >= 100 ? 'FAST' : finalWpm >= 70 ? 'OK' : 'SLOW';
  const verdictClass: VerdictClass =
    finalWpm >= 100 ? 'ok' : finalWpm >= 70 ? 'warn' : 'dim';

  const script: ScriptEntry[] = useMemo(() => {
    const out: ScriptEntry[] = [];
    out.push({ kind: 'cmd', text: 'session --end --summary' });
    out.push({
      kind: 'kv',
      lines: [
        ['session', 'closed'],
        ['duration', `${elapsed}s`],
        ['exit_code', '0'],
      ],
    });
    out.push({ kind: 'cmd', text: 'cat results.json' });
    out.push({
      kind: 'json',
      data: [
        ['wpm', finalWpm, 'num'],
        ['accuracy', `${finalAcc}%`, 'str'],
        ['raw', finalRaw, 'num'],
        ['consistency', `${consistency}%`, 'str'],
        ['chars', chars, 'num'],
        ['verdict', verdict, 'verdict'],
      ],
      verdictClass,
    });
    out.push({ kind: 'cmd', text: 'leaderboard --top 8' });
    out.push({ kind: 'lb', rows });
    out.push({ kind: 'hint' });
    return out;
  }, [finalWpm, finalAcc, finalRaw, consistency, chars, elapsed, rows, verdict, verdictClass]);

  const [step, setStep] = useState(0);
  const [typing, setTyping] = useState('');
  const [userLog, setUserLog] = useState<ScriptEntry[]>([]);
  const [cmdBuf, setCmdBuf] = useState('');
  const [cleared, setCleared] = useState(false);
  const shellActive = step >= script.length;
  const command = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Reveal the taller result panel only if the visitor is still taking the test.
  useEffect(() => {
    const panel = wrapRef.current?.parentElement;
    if (!panel) return;
    const { top, bottom } = panel.getBoundingClientRect();
    if (top >= 0 && top < window.innerHeight && bottom > window.innerHeight) {
      panel.scrollIntoView({ block: 'center' });
    }
  }, []);

  // play through scripted intro
  useEffect(() => {
    if (shellActive) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(script.length);
      return;
    }
    const cur = script[step];
    if (cur.kind === 'cmd') {
      let i = 0;
      setTyping('');
      const id = window.setInterval(() => {
        i++;
        setTyping(cur.text.slice(0, i));
        if (i >= cur.text.length) {
          window.clearInterval(id);
          setStep((s) => s + 1);
        }
      }, 18);
      return () => window.clearInterval(id);
    } else {
      const t = window.setTimeout(() => setStep((s) => s + 1), 140);
      return () => window.clearTimeout(t);
    }
  }, [step, script, shellActive]);

  // Keep keyboard input scoped to the terminal. Never reclaim focus after
  // someone has navigated away during the results animation.
  useEffect(() => {
    if (shellActive && document.activeElement === document.body) {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (rect && rect.top > 0 && rect.bottom < window.innerHeight) {
        command.current?.focus({ preventScroll: true });
      }
    }
  }, [shellActive]);

  // autoscroll to bottom as content arrives
  useEffect(() => {
    if (wrapRef.current) wrapRef.current.scrollTop = wrapRef.current.scrollHeight;
  }, [step, userLog, cmdBuf]);

  const runCommand = (raw: string) => {
    if (!raw) {
      setUserLog((l) => [...l, { kind: 'cmd', text: '' }]);
      return;
    }
    const [cmd, ...args] = raw.split(/\s+/);
    const next: ScriptEntry[] = [{ kind: 'cmd', text: raw }];
    if (cmd === 'play-again' || cmd === 'play_again' || cmd === 'restart') {
      onRestart();
      return;
    }
    if (cmd === 'submit') {
      const name = (args.join(' ') || '').trim().slice(0, 16);
      if (!name) {
        next.push({ kind: 'err', text: 'usage: submit <handle>' });
      } else if (submitted) {
        next.push({ kind: 'err', text: 'already submitted this session' });
      } else {
        const updatedRows = topRows(submitScore(name));
        next.push({ kind: 'ok', text: `✓ ${name} → leaderboard.txt` });
        next.push({ kind: 'lb', rows: updatedRows });
      }
    } else if (cmd === 'leaderboard' || cmd === 'lb') {
      next.push({ kind: 'lb', rows });
    } else if (cmd === 'results' || cmd === 'stats') {
      next.push({
        kind: 'json',
        data: [
          ['wpm', finalWpm, 'num'],
          ['accuracy', `${finalAcc}%`, 'str'],
          ['raw', finalRaw, 'num'],
          ['consistency', `${consistency}%`, 'str'],
          ['verdict', verdict, 'verdict'],
        ],
        verdictClass,
      });
    } else if (cmd === 'clear' || cmd === 'cls') {
      setCleared(true);
      setUserLog([]);
      return;
    } else if (cmd === 'help' || cmd === '?') {
      next.push({ kind: 'help' });
    } else if (cmd === 'whoami') {
      next.push({ kind: 'out', text: 'jordi.adoumie · pm/builder · ny' });
    } else {
      next.push({ kind: 'err', text: `command not found: ${cmd} — try 'help'` });
    }
    setUserLog((l) => [...l, ...next]);
  };

  const intro = cleared ? [] : script.slice(0, step);
  const current = script[step];
  const showingTypingCmd = current && current.kind === 'cmd';

  return (
    <div className="term-takeover">
      <div className="term-bar">
        <div className="term-dots">
          <span className="td td-r"></span>
          <span className="td td-y"></span>
          <span className="td td-g"></span>
        </div>
        <div className="term-title">jordi@portfolio: ~/typing-session</div>
        <div className="term-meta">
          <span>{finalWpm} wpm</span>
          <span className="sep">·</span>
          <span>{finalAcc}% acc</span>
        </div>
      </div>
      <div className="term-body" ref={wrapRef} onClick={() => {
        if (!window.getSelection()?.toString()) command.current?.focus();
      }}>
        {intro.map((entry, idx) => (
          <TermEntry key={'i' + idx} entry={entry} />
        ))}
        {showingTypingCmd && (
          <div className="term-line term-cmd">
            <Prompt />
            <span className="term-text">
              {typing}
              <span className="term-cursor">█</span>
            </span>
          </div>
        )}
        {userLog.map((entry, idx) => (
          <TermEntry key={'u' + idx} entry={entry} />
        ))}
        {shellActive && (
          <form className="term-line term-cmd term-live" onSubmit={e => {
            e.preventDefault();
            runCommand(cmdBuf.trim());
            setCmdBuf('');
          }}>
            <Prompt />
            <input ref={command} value={cmdBuf} maxLength={60} aria-label="Terminal command"
              autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false}
              placeholder="type help" onChange={e => setCmdBuf(e.target.value)}/>
          </form>
        )}
      </div>
      <div className="term-actions">
        <button onClick={onRestart}>↻ play again</button>
        {shellActive ? <>
          <button onClick={() => runCommand('results')}>results</button>
          <button onClick={() => runCommand('help')}>help</button>
        </> : <button onClick={() => setStep(script.length)}>skip intro</button>}
      </div>
    </div>
  );
}

function topRows(board: Score[]) {
  return [PINNED, ...board.filter(e => !(e.name === PINNED.name && e.wpm === PINNED.wpm))].slice(0, 8);
}

function Prompt() {
  return (
    <span className="term-prompt-full">
      <span className="p-user">jordi</span>
      <span className="p-at">@</span>
      <span className="p-host">portfolio</span>
      <span className="p-colon">:</span>
      <span className="p-path">~</span>
      <span className="p-sigil">$</span>
    </span>
  );
}

function TermEntry({ entry }: { entry: ScriptEntry }) {
  if (entry.kind === 'cmd') {
    return (
      <div className="term-line term-cmd">
        <Prompt />
        <span className="term-text">{entry.text}</span>
      </div>
    );
  }
  if (entry.kind === 'out') {
    return <div className="term-line term-out">{entry.text}</div>;
  }
  if (entry.kind === 'ok') {
    return (
      <div className="term-line term-out">
        <span className="ok">{entry.text}</span>
      </div>
    );
  }
  if (entry.kind === 'err') {
    return (
      <div className="term-line term-out">
        <span className="err">{entry.text}</span>
      </div>
    );
  }
  if (entry.kind === 'kv') {
    return (
      <div className="term-block">
        {entry.lines.map((parts, i) => (
          <div key={i} className="term-line term-out">
            <span className="key">{parts[0]}</span>
            <span className="eq">=</span>
            <span className="val">{parts[1]}</span>
          </div>
        ))}
      </div>
    );
  }
  if (entry.kind === 'help') {
    return (
      <div className="term-block">
        <div className="term-line term-out dim">commands:</div>
        <div className="term-line term-out indent">
          <span className="key">play-again</span>
          <span className="eq">·</span>
          <span className="dim">start a new typing run</span>
        </div>
        <div className="term-line term-out indent">
          <span className="key">submit &lt;handle&gt;</span>
          <span className="eq">·</span>
          <span className="dim">save your score to leaderboard.txt</span>
        </div>
        <div className="term-line term-out indent">
          <span className="key">leaderboard</span>
          <span className="eq">·</span>
          <span className="dim">print top 8</span>
        </div>
        <div className="term-line term-out indent">
          <span className="key">results</span>
          <span className="eq">·</span>
          <span className="dim">re-print results.json</span>
        </div>
        <div className="term-line term-out indent">
          <span className="key">clear</span>
          <span className="eq">·</span>
          <span className="dim">clear the buffer</span>
        </div>
        <div className="term-line term-out indent">
          <span className="key">whoami</span>
          <span className="eq">·</span>
          <span className="dim">about the host</span>
        </div>
      </div>
    );
  }
  if (entry.kind === 'hint') {
    return (
      <div className="term-block term-hint-block">
        type <span className="val">submit &lt;handle&gt;</span> to save locally or <span className="val">help</span> for commands.
      </div>
    );
  }
  if (entry.kind === 'json') {
    const { data, verdictClass } = entry;
    return (
      <div className="term-block term-json">
        <div className="term-line term-out punct">{'{'}</div>
        {data.map(([k, v, type], i) => (
          <div key={k} className="term-line term-out indent">
            <span className="json-k">"{k}"</span>
            <span className="punct">:</span>
            <span className={'json-v ' + (type === 'verdict' ? 'verdict ' + verdictClass : type)}>
              {type === 'num' ? v : `"${v}"`}
            </span>
            {i < data.length - 1 && <span className="punct">,</span>}
          </div>
        ))}
        <div className="term-line term-out punct">{'}'}</div>
      </div>
    );
  }
  if (entry.kind === 'lb') {
    return (
      <div className="term-block term-lb">
        <div className="term-line term-out term-lb-head">
          <span className="lbc rank">#</span>
          <span className="lbc name">handle</span>
          <span className="lbc wpm">wpm</span>
          <span className="lbc acc">acc</span>
          <span className="lbc when">when</span>
        </div>
        {entry.rows.map((e, i) => (
          <div key={i} className={'term-line term-out term-lb-row' + (e.pinned ? ' pinned' : '')}>
            <span className="lbc rank">{e.pinned ? '★' : String(i + 1).padStart(2, '0')}</span>
            <span className="lbc name">
              {e.name}
              {e.pinned && <span className="dim"> ·host</span>}
            </span>
            <span className="lbc wpm">{e.wpm}</span>
            <span className="lbc acc">{e.acc}%</span>
            <span className="lbc when">{e.when}</span>
          </div>
        ))}
        {entry.rows.length === 1 && (
          <div className="term-line term-out dim">∅ no challengers yet</div>
        )}
      </div>
    );
  }
  return null;
}
