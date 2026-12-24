import { STEP } from './model/orbits';

export function time(tick: number) {
  const minutes = (tick * STEP) / 60;
  return [Math.floor(minutes / 60), minutes % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export const percent = (share: number) =>
  (100 * share).toFixed(2).replace('.', ',') + ' %';
export const gap = (seconds: number) =>
  (seconds >= 3600 ? Math.floor(seconds / 3600) + ' ч ' : '') +
  (seconds % 3600) / 60 +
  ' мин';
