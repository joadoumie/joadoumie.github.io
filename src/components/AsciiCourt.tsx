import { useEffect, useRef, useState } from 'react';
import { START, FLOOR, RELEASE, arc, clampPosition, powerAt, rebound, shoot, target, type Shot } from '../lib/court';
import { CourtArt, Shooter } from './CourtArt';
import { Icon } from './Icon';
import '../styles/court.css';

const RECORD = 'jordi.court.bestStreak';
const EMPTY = { points: 0, made: 0, attempts: 0, streak: 0 };
function bestStreak() {
  try { return Number(localStorage.getItem(RECORD)) || 0; } catch { return 0; }
}

export function AsciiCourt() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const reset = useRef<() => void>();
  const audio = useRef<AudioContext>();
  const [sound, setSound] = useState(false);
  const [score, setScore] = useState(EMPTY);
  const [best, setBest] = useState(bestStreak);
  const [feedback, setFeedback] = useState('');
  const [range, setRange] = useState(target(START).points);

  const toggleSound = () => {
    const ctx = audio.current ??= new AudioContext();
    if (sound) void ctx.suspend();
    else void ctx.resume();
    setSound(!sound);
  };

  useEffect(() => {
    const wrap = root.current!;
    const court = stage.current!;
    const player = court.querySelector('.player')!;
    const trail = court.querySelectorAll('.trail text');
    const ball = court.querySelector('.ball')!;
    const guide = court.querySelectorAll('.guide text');
    const meter = wrap.querySelector<HTMLElement>('.meter')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let x = START, goal = START;
    let input: number | 'keyboard' | null = null;
    let pending: { id: number; startX: number; timer: number } | undefined;
    let chargingSince = 0;
    let shot: Shot | undefined;
    let elapsed = 0, phase = 0;
    let totals = EMPTY, record = bestStreak();
    let previousRange = target(START).points;
    let raf = 0, last = 0, visible = false;

    function tone(hz: number, duration: number, delay = 0) {
      const ctx = audio.current;
      if (ctx?.state !== 'running') return;
      const at = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(.09, at);
      gain.gain.exponentialRampToValueAtTime(.001, at + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + duration);
    }

    function result(s: Shot) {
      totals = {
        points: totals.points + s.value, made: totals.made + Number(s.made),
        attempts: totals.attempts + 1, streak: s.made ? totals.streak + 1 : 0,
      };
      if (totals.streak > record) {
        record = totals.streak;
        setBest(record);
        try { localStorage.setItem(RECORD, String(record)); } catch { /* session only */ }
      }
      setScore(totals);
      setFeedback(s.label + (s.made ? ' +' + s.value : ''));
      court.dataset.result = s.made ? 'made' : 'miss';
      if (s.label === 'short' && s.endX < 390) court.dataset.result = 'airball';
      tone(s.made ? 659 : 135, .16);
      if (s.made) tone(988, .26, .09);
    }

    function position(value: number) {
      x = value;
      const {center, radius, points} = target(x);
      if (previousRange !== points) {
        previousRange = points;
        setRange(points);
      }
      meter.style.setProperty('--left', (center - radius) * 100 + '%');
      meter.style.setProperty('--width', radius * 200 + '%');
      const ideal = shoot(x, center);
      guide.forEach((dot, i) => {
        const progress = (i + 1) / (guide.length + 1);
        const point = arc(ideal, progress);
        dot.setAttribute('transform', `translate(${point.x} ${point.y})`);
      });
    }
    function power(p: number) {
      meter.style.setProperty('--power', p * 100 + '%');
      const zone = target(x);
      meter.classList.toggle('ready', Math.abs(p - zone.center) <= zone.radius);
    }
    function clearShot() {
      shot = undefined;
      phase = 0;
      setFeedback('');
      delete court.dataset.result;
      court.classList.remove('flight', 'follow-through');
      power(0);
    }
    function draw(now: number) {
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
      last = now;
      let jump = 0;
      let bx = x + 23, by = 212;
      if (shot) {
        const flight = shot;
        const before = elapsed;
        elapsed += dt;
        const t = elapsed - shot.duration;
        if (t >= 0 && before < shot.duration) result(shot);
        if (elapsed > .42) court.classList.remove('follow-through');
        if (!reduced.matches) {
          trail.forEach((dot, i) => {
            const progress = (elapsed - .045 * (i + 1)) / flight.duration;
            if (progress <= 0 || progress > 1) {
              dot.setAttribute('visibility', 'hidden');
            } else {
              const sample = arc(flight, progress);
              dot.setAttribute('visibility', 'visible');
              dot.setAttribute('transform', `translate(${sample.x} ${sample.y})`);
            }
          });
        }
        if (t < 0) {
          const u = elapsed / shot.duration;
          ({x: bx, y: by} = arc(shot, u));
          if (!reduced.matches) jump = 12 * Math.max(0, 1 - (elapsed / .28) ** 2);
        } else {
          const point = rebound(shot, Math.min(.84, t));
          const back = Math.min(1, Math.max(0, (t - .84) / .42));
          bx = point.x + (bx - point.x) * back;
          by = point.y + (by - point.y) * back - 38 * 4 * back * (1 - back);
          if (back === 1) clearShot();
        }
      } else if (input !== null) {
        const p = powerAt(now - chargingSince);
        power(p);
        bx = x + RELEASE.x;
        jump = reduced.matches ? 0 : p * 12;
        by = RELEASE.y + 12 - jump;
      } else {
        if (Math.abs(goal - x) > .05) position(reduced.matches ? goal : x + (goal - x) * (1 - Math.exp(-17 * dt)));
        phase = reduced.matches ? 0 : (phase + dt * 1.24) % 1;
        bx = x + 23;
        by = FLOOR - 23 + 23 * (1 - Math.abs(2 * phase - 1)) ** 2;
        jump = reduced.matches ? 0 : -2 * Math.sin(phase * Math.PI);
      }
      player.setAttribute('transform', `translate(${x} ${245 - jump})`);
      ball.setAttribute('transform', `translate(${bx} ${by})`);
      if (visible && (!reduced.matches || shot || input !== null)) raf = requestAnimationFrame(draw);
      else last = 0;
    }
    function wake() {
      if (visible && !last) draw(performance.now());
    }
    // WebKit can report pointer timestamps with a different time origin
    // from requestAnimationFrame. Keep both ends of the hold on one clock.
    function eventTime(e: Event) {
      const now = performance.now();
      return e.timeStamp > 0 && e.timeStamp <= now + 1 ? e.timeStamp : now;
    }
    function begin(source: number | 'keyboard', time: number) {
      if (input !== null || (shot && elapsed < shot.duration)) return;
      cancelHold();
      clearShot();
      position(goal);
      input = source;
      chargingSince = time;
      court.classList.add('charging');
      wake();
    }
    function cancelHold() {
      if (pending) window.clearTimeout(pending.timer);
      pending = undefined;
    }
    function cancel() {
      cancelHold();
      if (input === null) return;
      input = null;
      court.classList.remove('charging');
      power(0);
    }
    function release(source: number | 'keyboard', time: number) {
      if (input !== source) return;
      const p = powerAt(time - chargingSince);
      input = null;
      court.classList.remove('charging');
      court.classList.add('flight', 'follow-through');
      power(p);
      shot = shoot(x, p);
      elapsed = 0;
      tone(320, .1);
    }
    const pointerX = (e: PointerEvent) => {
      const rect = court.getBoundingClientRect();
      return clampPosition((e.clientX - rect.left) / rect.width * 520);
    };
    const move = (e: PointerEvent) => {
      if (!e.isPrimary || input !== null || shot) return;
      if (pending) {
        if (pending.id !== e.pointerId || Math.abs(e.clientX - pending.startX) < 5) return;
        cancelHold();
      }
      goal = pointerX(e);
      wake();
    };
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || input !== null || pending || (shot && elapsed < shot.duration)) return;
      court.setPointerCapture(e.pointerId);
      goal = pointerX(e);
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        // Let a horizontal drag move the shooter without firing a shot.
        if (shot) clearShot();
        position(goal);
        wake();
        const id = e.pointerId;
        const timer = window.setTimeout(() => begin(id, performance.now()), 180);
        pending = { id, startX: e.clientX, timer };
        return;
      }
      begin(e.pointerId, eventTime(e));
    };
    const up = (e: PointerEvent) => {
      if (pending?.id === e.pointerId) cancelHold();
      release(e.pointerId, eventTime(e));
    };
    const lost = (e: PointerEvent) => {
      if (input === e.pointerId || pending?.id === e.pointerId) cancel();
    };
    const keydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancel();
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat) begin('keyboard', eventTime(e));
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (input !== null || (shot && elapsed < shot.duration)) return;
        if (shot) clearShot();
        goal = clampPosition(goal + (e.key === 'ArrowLeft' ? -22 : 22));
        wake();
      }
    };
    const keyup = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') release('keyboard', eventTime(e));
    };
    reset.current = () => {
      cancel();
      clearShot();
      totals = EMPTY;
      setScore(totals);
      goal = START;
      wake();
    };
    position(x);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancel();
        cancelAnimationFrame(raf);
        last = 0;
      }
    });
    observer.observe(court);
    court.addEventListener('pointermove', move);
    court.addEventListener('pointerdown', down);
    court.addEventListener('pointerup', up);
    court.addEventListener('lostpointercapture', lost);
    court.addEventListener('pointercancel', lost);
    court.addEventListener('keydown', keydown);
    court.addEventListener('keyup', keyup);
    court.addEventListener('blur', cancel);
    window.addEventListener('blur', cancel);
    reduced.addEventListener('change', wake);
    return () => {
      cancelHold();
      observer.disconnect();
      cancelAnimationFrame(raf);
      court.removeEventListener('pointermove', move);
      court.removeEventListener('pointerdown', down);
      court.removeEventListener('pointerup', up);
      court.removeEventListener('lostpointercapture', lost);
      court.removeEventListener('pointercancel', lost);
      court.removeEventListener('keydown', keydown);
      court.removeEventListener('keyup', keyup);
      court.removeEventListener('blur', cancel);
      window.removeEventListener('blur', cancel);
      reduced.removeEventListener('change', wake);
      void audio.current?.close();
    };
  }, []);

  const soundLabel = sound ? 'Mute court' : 'Enable court sound';
  return <div className="court-wrap" ref={root}>
    <div className="court-window">
      <div className="court-bar">
        <span className="lights" aria-hidden="true"><i/><i/><i/></span>
        <span className="window-title">jordi@portfolio: ~/court</span>
        <button title={soundLabel} aria-label={soundLabel} onClick={toggleSound}><Icon name={sound ? 'sound' : 'mute'} size={16}/></button>
        <button title="Reset score" aria-label="Reset score" onClick={() => reset.current?.()}><Icon name="reset" size={16}/></button>
      </div>
      <div className="shell-command"><b>$</b> ./basketball <span>--live</span></div>
      <div className="court-hud">
        <span>pts <b>{score.points}</b></span>
        <span>fg <b>{score.made}/{score.attempts}</b></span>
        <span>fg% <b>{score.attempts ? Math.round(score.made*100/score.attempts)+'%' : '—'}</b></span>
        <span>streak <b>{score.streak}</b></span>
        <span title="Best streak on this device">best <b>{best}</b></span>
      </div>
      <button ref={stage} className="court-stage" aria-label="Basketball court. Move with arrow keys. Hold Space and release in the green zone to shoot. Escape cancels." onContextMenu={e => e.preventDefault()}>
        <svg viewBox="0 0 520 284" aria-hidden="true">
          <CourtArt/>
          <g className="guide" textAnchor="middle">
            {Array.from({length: 14}, (_, i) => <text key={i} y="5">·</text>)}
          </g>
          <g className="player"><Shooter/></g>
          <g className="trail" textAnchor="middle">
            {['*', '+', '·', '.'].map((char, i) =>
              <text key={char} y="5" opacity={1 - i * .2}>{char}</text>
            )}
          </g>
          <g className="ball"><text y=".3em" textAnchor="middle">@</text></g>
        </svg>
        {feedback && <span className="result">{feedback}</span>}
      </button>
      <div className="power-row">
        <span>power</span>
        <div className="meter"><i/><b/></div>
        <strong>{range} pt</strong>
      </div>
    </div>
    <div className="court-caption">
      <span className="pointer-help"><b>hold</b> anywhere on court · <b>release</b> in green</span>
      <span className="key-help">← → move · hold <kbd>space</kbd> · release in green</span>
    </div>
    <span className="sr-only" role="status">{feedback && feedback + ' · ' + score.points + ' points'}</span>
  </div>;
}
