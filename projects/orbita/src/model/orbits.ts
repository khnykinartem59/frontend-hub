export type Vector = [number, number, number];

export const DEG = Math.PI / 180;
export const EARTH = 6371;
export const ALTITUDE = 550;
export const RADIUS = EARTH + ALTITUDE;
export const STEP = 120;
export const DAY = 86400;
export const TICKS = DAY / STEP;
export const PER_PLANE = 16;
export const PLANES = 3;
export const GATEWAY = PLANES * PER_PLANE;
export const sites = [
  { id: 'Мурманск', lat: 68.97, lon: 33.07 },
  { id: 'C65', lat: 65, lon: 60 },
  { id: 'C70', lat: 70, lon: 90 },
  { id: 'C72', lat: 72, lon: 130 },
];
export const clients = sites.slice(1);
export const ground: Vector[] = sites.map(({ lat, lon }) => [
  EARTH * Math.cos(lat * DEG) * Math.cos(lon * DEG),
  EARTH * Math.cos(lat * DEG) * Math.sin(lon * DEG),
  EARTH * Math.sin(lat * DEG),
]);

const inclination = 87 * DEG;
const omega = Math.sqrt(398600.435507 / RADIUS ** 3);
const siderealRate = (2 * Math.PI) / 86164.09054;

export function nodeName(index: number) {
  return index < GATEWAY
    ? 'S' + String(index + 1).padStart(2, '0')
    : sites[index - GATEWAY].id;
}

// Два базисных вектора плоскости. Долгота узла отсчитывается в системе Земли.
export function planeAt(plane: number, seconds: number) {
  const node = (plane * 60 - 12) * DEG - siderealRate * seconds;
  const cx = RADIUS * Math.cos(node);
  const cy = RADIUS * Math.sin(node);
  const sx = -cy * Math.cos(inclination);
  const sy = cx * Math.cos(inclination);
  const sz = RADIUS * Math.sin(inclination);
  return (angle: number): Vector => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return [cx * c + sx * s, cy * c + sy * s, sz * s];
  };
}

export function positionsAt(seconds: number, phase: number) {
  const positions: Vector[] = [];
  for (const [plane, offset] of [0, phase, 15].entries()) {
    const orbit = planeAt(plane, seconds);
    for (let slot = 0; slot < PER_PLANE; slot++) {
      positions.push(
        orbit(((slot * 360) / PER_PLANE + offset) * DEG + omega * seconds),
      );
    }
  }
  return positions.concat(ground);
}

export function distance2(a: Vector, b: Vector) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}
