export const START = 92;
export const FLOOR = 235;
// Ball center relative to the raised hand of the four-line stick figure.
export const RELEASE = { x: 18, y: 168 };
export const RIM = { x: 424, y: 115 };
export const clampPosition = (x: number) => Math.max(42, Math.min(334, x));

export function target(x: number) {
  const distance = (334 - clampPosition(x)) / (334 - 42);
  return {
    center: .36 + distance * .44,
    radius: .13 - distance * .055,
    points: x < 164 ? 3 : 2,
  };
}

// Repeating sweep lets a player who held too long wait for the next pass.
export function powerAt(ms: number) {
  return 1 - Math.abs(1 - Math.max(0, ms) / 1250 % 2);
}

export function shoot(x: number, power: number) {
  const { center, radius, points } = target(x);
  const error = (power - center) / radius;
  const made = Math.abs(error) <= 1 + 1e-9;
  const long = !made && error > 0;
  const shortfall = Math.min(1, Math.max(0, (center - radius - power) / (center - radius)));
  const endX = made ? RIM.x + error * 8 : long ? 433 : 400 - shortfall * (367 - x) * .65;
  const endY = made ? RIM.y : long ? 95 : RIM.y - 12 + shortfall * 106;
  return {
    from: x + RELEASE.x, endX, endY, made, long,
    value: made ? points : 0,
    label: made ? (Math.abs(error) < .32 ? 'swish!' : 'bucket!') : long ? 'long' : 'short',
    height: 38 + (endX - x) * .13 + (long ? 6 : 0),
    duration: .48 + (endX - x) * .0013,
  };
}

export type Shot = ReturnType<typeof shoot>;

export function arc(shot: Shot, progress: number) {
  return {
    x: shot.from + (shot.endX - shot.from) * progress,
    y: RELEASE.y + (shot.endY - RELEASE.y) * progress - 4 * shot.height * progress * (1 - progress),
  };
}

// Integrate the rebound analytically so hits look the same on high-refresh screens.
export function rebound(shot: Shot, seconds: number) {
  const gravity = 980;
  const velocity = shot.made ? 210 : -122;
  const speed = Math.sqrt(velocity ** 2 + 2 * gravity * (FLOOR - shot.endY));
  const hit = (speed - velocity) / gravity;
  const bounce = seconds - hit;
  return {
    x: shot.endX - seconds * (shot.made ? 16 : 110),
    y: bounce < 0
      ? shot.endY + velocity * seconds + gravity * seconds ** 2 / 2
      : Math.min(FLOOR, FLOOR - .38 * speed * bounce + gravity * bounce ** 2 / 2),
  };
}
