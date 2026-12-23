import dayUrl from '../assets/earth-natural-equirect.png';
import nightUrl from '../assets/earth-night.webp';

const WIDTH = 2048;
const HEIGHT = WIDTH / 2;
const TAU = 2 * Math.PI;

async function texture(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
  return { image, pixels: ctx.getImageData(0, 0, WIDTH, HEIGHT).data };
}

export async function loadEarth() {
  const [day, night] = await Promise.all([
    texture(dayUrl),
    texture(nightUrl).catch(() => null),
  ]);
  return { day, night };
}
export type Maps = Awaited<ReturnType<typeof loadEarth>>;

// Обратная ортографическая проекция сферы. При вращении по долготе меняется
// только сдвиг текстуры. Тригонометрию пересчитываем при наклоне и ресайзе.
export function createSurface(maps: Maps) {
  const surface = document.createElement('canvas');
  const ctx = surface.getContext('2d')!;
  const day = maps.day.pixels;
  const night = maps.night?.pixels;
  let size = 0;
  let latitude = NaN;
  let frame: ImageData;
  let offsets: Int32Array;
  let sunlight: Float32Array;
  let rim: Float32Array;
  let lastShift = NaN;

  function project(n: number, tilt: number) {
    latitude = tilt;
    size = surface.width = surface.height = n;
    lastShift = NaN;
    frame = ctx.createImageData(n, n);
    offsets = new Int32Array(n * n).fill(-1);
    sunlight = new Float32Array(n * n);
    rim = new Float32Array(n * n);
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);
    for (let row = 0; row < n; row++) {
      const y = 1 - ((row + 0.5) * 2) / n;
      for (let col = 0; col < n; col++) {
        const x = ((col + 0.5) * 2) / n - 1;
        const z2 = 1 - x * x - y * y;
        if (z2 <= 0) continue;
        const z = Math.sqrt(z2);
        const u = 0.5 + Math.atan2(x, z * c - y * s) / TAU;
        const v =
          0.5 - Math.asin(Math.min(1, Math.max(-1, y * c + z * s))) / Math.PI;
        const i = row * n + col;
        offsets[i] =
          Math.min(HEIGHT - 1, Math.floor(v * HEIGHT)) * WIDTH +
          (Math.floor(u * WIDTH) % WIDTH);
        const light = -0.74 * x + 0.52 * y + 0.45 * z;
        const blend = Math.max(0, Math.min(1, (light + 0.17) * 2.9));
        sunlight[i] =
          blend * blend * (3 - 2 * blend) * (0.56 + 0.55 * Math.max(light, 0));
        rim[i] = (1 - z) ** 3 * (0.5 + blend * 0.7);
        frame.data[4 * i + 3] = Math.min(255, z2 * n * 80);
      }
    }
  }

  return (diameter: number, tilt: number, longitude: number) => {
    const n = Math.max(96, Math.min(640, Math.round(diameter)));
    if (n !== size || tilt !== latitude) project(n, tilt);
    const shift = Math.round((longitude / TAU) * WIDTH);
    if (shift === lastShift) return surface;
    lastShift = shift;
    const out = frame.data;
    const mask = WIDTH - 1;
    for (let i = 0; i < offsets.length; i++) {
      const pixel = offsets[i];
      if (pixel < 0) continue;
      const index = ((pixel & ~mask) + ((pixel + shift) & mask)) * 4;
      const daylight = sunlight[i];
      const atmosphere = rim[i];
      const city = night
        ? night[index + 3] * Math.max(0, 1 - daylight * 1.7)
        : 0;
      out[i * 4] =
        day[index] * (0.06 + daylight * 0.91) +
        city * 1.25 +
        atmosphere * 61 +
        2;
      out[i * 4 + 1] =
        day[index + 1] * (0.09 + daylight * 0.98) +
        city * 0.79 +
        atmosphere * 160 +
        6;
      out[i * 4 + 2] =
        day[index + 2] * (0.17 + daylight * 1.08) +
        city * 0.37 +
        atmosphere * 280 +
        19;
    }
    ctx.putImageData(frame, 0, 0);
    return surface;
  };
}
