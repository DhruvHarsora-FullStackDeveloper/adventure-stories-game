import type { Point } from '../story';

export type Motion = {
  points: Point[];
  /** Clock time at each point, in seconds. */
  times: number[];
  hop: boolean;
};

export type Pose = {
  x: number;
  y: number;
  /** Height above the ground while hopping. */
  lift: number;
  /** 0 standing still, 1 in full stride. */
  stride: number;
  /** Number of hops landed so far. */
  landed: number;
};

const WALK_SPEED = 235;
const HOP_SECONDS = 0.55;
const LONGEST_HOP = 215;

export const standAt = (point: Point): Motion => ({
  points: [point],
  times: [0],
  hop: false
});

export function planMotion(path: Point[], start: number, hop: boolean): Motion {
  const points = [path[0]];
  const times = [start];
  for (const to of path.slice(1)) {
    const from = points[points.length - 1];
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const parts = hop ? Math.max(1, Math.ceil(distance / LONGEST_HOP)) : 1;
    for (let i = 1; i <= parts; i++) {
      points.push({
        x: from.x + ((to.x - from.x) * i) / parts,
        y: from.y + ((to.y - from.y) * i) / parts
      });
      times.push(times[times.length - 1] + (hop ? HOP_SECONDS : distance / WALK_SPEED));
    }
  }
  return { points, times, hop };
}

export const endOf = (motion: Motion) => motion.times[motion.times.length - 1];

export function poseAt(motion: Motion, clock: number): Pose {
  'worklet';
  const { points, times, hop } = motion;
  const last = points.length - 1;
  if (last === 0 || clock >= times[last]) {
    return {
      x: points[last].x,
      y: points[last].y,
      lift: 0,
      stride: 0,
      landed: hop ? last : 0
    };
  }
  if (clock <= times[0]) return { x: points[0].x, y: points[0].y, lift: 0, stride: 0, landed: 0 };
  let i = 0;
  while (clock >= times[i + 1]) i++;
  const raw = (clock - times[i]) / (times[i + 1] - times[i]);
  // A hop spends its first and last moments on the ground.
  const p = hop ? Math.min(1, Math.max(0, (raw - 0.12) / 0.72)) : raw;
  const [a, b] = [points[i], points[i + 1]];
  return {
    x: a.x + (b.x - a.x) * p,
    y: a.y + (b.y - a.y) * p,
    lift: hop ? Math.sin(p * Math.PI) * 58 : 0,
    stride: hop ? 0 : Math.min(1, (clock - times[0]) / 0.2, (times[last] - clock) / 0.2),
    landed: hop ? i : 0
  };
}

/** Things further up the picture are further away, so they are smaller. */
export function depthScale(y: number) {
  'worklet';
  return Math.min(1.05, Math.max(0.78, 0.8 + ((y - 575) / 140) * 0.2));
}
