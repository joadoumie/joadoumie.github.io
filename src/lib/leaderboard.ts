export type Score = {
  name: string;
  wpm: number;
  acc: number;
  when: string;
  pinned?: boolean;
};

export const LEADERBOARD_KEY = 'jordi.leaderboard.v1';

// jordi's PB always pinned at top, can't be displaced
export const PINNED: Score = {
  name: 'joadoumie',
  wpm: 129,
  acc: 99,
  when: 'personal best',
  pinned: true,
};

export function loadBoard(): Score[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    const stored: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(stored)) return [];
    return stored.filter((row): row is Score =>
      row && typeof row.name === 'string' && typeof row.when === 'string' &&
      Number.isFinite(row.wpm) && Number.isFinite(row.acc)
    ).sort((a, b) => b.wpm - a.wpm).slice(0, 50);
  } catch {
    return [];
  }
}

export function saveBoard(entries: Score[]): void {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  } catch {
    // ignore (private browsing, etc.)
  }
}
