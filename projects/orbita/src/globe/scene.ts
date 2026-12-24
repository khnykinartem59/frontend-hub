import { failed, type Settings } from '../model/network';
import {
  DEG,
  EARTH,
  GATEWAY,
  PER_PLANE,
  nodeName,
  planeAt,
  positionsAt,
  type Vector,
} from '../model/orbits';

import { createSurface, type Maps } from './earth';

interface Point {
  x: number;
  y: number;
  visible: boolean;
}
export interface Hit extends Point {
  id: number;
}
export interface Camera {
  lon: number;
  lat: number;
  zoom: number;
  spin: boolean;
}
export const home: Camera = {
  lon: 28 * DEG,
  lat: 29 * DEG,
  zoom: 1,
  spin: true,
};
export const colors = ['#75efce', '#beafff', '#64baff'];
const gold = '#ffca75';
const red = '#ff778f';
const roll = -0.29;
const tau = Math.PI * 2;

interface Frame {
  camera: Camera;
  flat: boolean;
  rings: boolean;
  labels: boolean;
  settings: Settings;
  tick: number;
  seconds: number;
  client: number;
  selected: number | null;
  path: number[];
}

function orbitView(cx: number, cy: number, r: number, camera: Camera) {
  const { lat, lon } = camera;
  const c = Math.cos(lon),
    s = Math.sin(lon);
  const ca = Math.cos(lat),
    sa = Math.sin(lat);
  const cr = Math.cos(roll),
    sr = Math.sin(roll);
  return ([x, y, z]: Vector): Point => {
    const facing = x * c + y * s;
    const east = (y * c - x * s) / EARTH;
    const down = (facing * sa - z * ca) / EARTH;
    const depth = facing * ca + z * sa;
    return {
      x: cx + r * (east * cr - down * sr),
      y: cy + r * (east * sr + down * cr),
      visible: depth >= 0 || east * east + down * down >= 1,
    };
  };
}

function icon(
  ctx: CanvasRenderingContext2D,
  point: Point,
  color: string,
  angle: number,
  emphasis: boolean,
  offline: boolean,
  scale: number,
) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(angle);
  const size = scale * (emphasis ? 1.35 : 1);
  ctx.scale(size, size);
  if (emphasis || offline) {
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, tau);
    ctx.fillStyle = '#0a102eb0';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = emphasis ? 10 : 5;
  ctx.fillRect(-7, -0.8, 14, 1.6);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.85;
  ctx.fillStyle = offline ? '#652136' : '#1c397a';
  for (const off of [-8, 3]) {
    ctx.fillRect(off, -2.7, 5, 5.4);
    ctx.strokeRect(off, -2.7, 5, 5.4);
    ctx.fillStyle = color;
    ctx.fillRect(off + 2.1, -2.5, 0.7, 5);
    ctx.fillStyle = offline ? '#652136' : '#1c397a';
  }
  ctx.fillStyle = offline ? red : '#f4f8ff';
  ctx.fillRect(-2, -3.6, 4, 7.2);
  ctx.fillStyle = color;
  ctx.fillRect(-1.5, 2, 3, 2);
  if (offline) {
    ctx.beginPath();
    ctx.moveTo(-7, 7);
    ctx.lineTo(7, -7);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function tag(
  ctx: CanvasRenderingContext2D,
  point: Point,
  label: string,
  color: string,
  side: number,
) {
  ctx.font = 'bold 11px "Manrope Variable", sans-serif';
  const w = ctx.measureText(label).width + 12;
  const x = point.x + (side === 1 ? 10 : -10 - w);
  const y = point.y - 10;
  ctx.fillStyle = '#080f29e8';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 19, 5);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(label, x + 6, y + 13.5);
}

export function createScene(canvas: HTMLCanvasElement, maps: Maps) {
  const ctx = canvas.getContext('2d')!;
  const globe = createSurface(maps);
  return ({
    camera,
    settings,
    seconds,
    client,
    selected,
    tick,
    path,
    flat,
    rings,
    labels,
  }: Frame): Hit[] => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return [];
    const dpr = Math.min(devicePixelRatio, 2);
    if (
      canvas.width !== Math.round(w * dpr) ||
      canvas.height !== Math.round(h * dpr)
    ) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2 - (w < 490 && !flat ? 12 : 0),
      cy = h / 2;
    const r =
      Math.min(w < 490 ? (w - 65) * 0.445 : w * 0.388, h * 0.397) * camera.zoom;
    const flatWidth = Math.min(w - 18, 2 * (h - 94));
    const flatHeight = flatWidth / 2;
    const project = flat
      ? ([x, y, z]: Vector): Point => ({
          x: cx + (flatWidth * Math.atan2(y, x)) / tau,
          y: cy - (flatHeight * Math.atan2(z, Math.hypot(x, y))) / Math.PI,
          visible: true,
        })
      : orbitView(cx, cy, r, camera);

    if (flat) {
      ctx.drawImage(
        maps.day.image,
        cx - flatWidth / 2,
        cy - flatHeight / 2,
        flatWidth,
        flatHeight,
      );
      ctx.fillStyle = '#081b4b66';
      ctx.fillRect(
        cx - flatWidth / 2,
        cy - flatHeight / 2,
        flatWidth,
        flatHeight,
      );
      ctx.strokeStyle = '#c5e6ff35';
      ctx.lineWidth = 0.7;
      for (let j = 1; j < 12; j++) {
        ctx.beginPath();
        const x = cx + flatWidth * (j / 12 - 0.5);
        ctx.moveTo(x, cy - flatHeight / 2);
        ctx.lineTo(x, cy + flatHeight / 2);
        if (j < 6) {
          const y = cy + flatHeight * (j / 6 - 0.5);
          ctx.moveTo(cx - flatWidth / 2, y);
          ctx.lineTo(cx + flatWidth / 2, y);
        }
        ctx.stroke();
      }
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(roll);
      const glow = ctx.createRadialGradient(0, 0, r * 0.98, 0, 0, r * 1.28);
      glow.addColorStop(0, '#8fd9ffef');
      glow.addColorStop(0.082, '#40a7ff92');
      glow.addColorStop(0.26, '#306ff642');
      glow.addColorStop(1, '#165bc200');
      ctx.fillStyle = glow;
      ctx.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
      ctx.drawImage(
        globe(2 * r * dpr, camera.lat, camera.lon),
        -r,
        -r,
        2 * r,
        2 * r,
      );
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.strokeStyle = '#bbecffae';
      ctx.lineWidth = 1.05;
      ctx.stroke();
      ctx.restore();
    }
    if (rings) {
      for (let plane = 0; plane < settings.stage; plane++) {
        const orbit = planeAt(plane, seconds);
        ctx.beginPath();
        let last: Point | undefined;
        for (let i = 0; i <= 220; i++) {
          const p = project(orbit((i * tau) / 220));
          if (
            last?.visible &&
            p.visible &&
            (!flat || Math.abs(p.x - last.x) < flatWidth / 2)
          )
            ctx.lineTo(p.x, p.y);
          else ctx.moveTo(p.x, p.y);
          last = p;
        }
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = colors[plane] + 'c4';
        ctx.shadowColor = '#081226';
        ctx.shadowBlur = 3;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
    const points = positionsAt(seconds, settings.phase).map(project);
    if (path.length) {
      ctx.beginPath();
      for (let i = 1; i < path.length; i++) {
        const start = points[path[i - 1]],
          end = points[path[i]];
        if (!start.visible || !end.visible) continue;
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
      }
      ctx.strokeStyle = '#532b1cdf';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.shadowColor = gold;
      ctx.shadowBlur = 8;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    const hits: Hit[] = [];
    const scale = Math.max(0.72, Math.min(1.15, w / 540));
    for (let id = 0; id < settings.stage * PER_PLANE; id++) {
      const p = points[id];
      if (!p.visible) continue;
      const off = failed(id, tick, settings);
      const hot = path.includes(id) || selected === id;
      const color = off ? red : hot ? gold : colors[Math.floor(id / PER_PLANE)];
      icon(
        ctx,
        p,
        color,
        flat ? -0.22 : Math.atan2(p.y - cy, p.x - cx) + Math.PI / 2,
        hot,
        off,
        scale,
      );
      if (labels || selected === id)
        tag(ctx, p, nodeName(id), color, p.x > cx ? -1 : 1);
      hits.push({ ...p, id });
    }
    const focus = GATEWAY + client + 1;
    for (let id = GATEWAY; id < points.length; id++) {
      const p = points[id];
      if (!p.visible) continue;
      const show = id === focus || id === GATEWAY;
      const color =
        id === GATEWAY ? '#e2c7ff' : id === focus ? gold : '#f1f9ff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, show ? 5 : 3, 0, tau);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#0b153a';
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fill();
      if (show) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8, 0, tau);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.15;
        ctx.stroke();
        const side = points[focus].x >= points[GATEWAY].x ? 1 : -1;
        const direction = id === focus ? side : -side;
        const width = id === focus ? 38 : 81;
        if (p.x + direction * width > 0 && p.x + direction * width < w)
          tag(ctx, p, nodeName(id), color, direction);
      }
      if (id !== GATEWAY) hits.push({ ...p, id });
    }
    return hits;
  };
}
