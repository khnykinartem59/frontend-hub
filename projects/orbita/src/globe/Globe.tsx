import { useEffect, useRef, useState } from 'react';

import { type Settings } from '../model/network';
import { STEP } from '../model/orbits';

import { loadEarth } from './earth';
import { createScene, home } from './scene';

interface GlobeProps {
  tick: number;
  client: number;
  path: number[];
  settings: Settings;
}
export function Globe({ tick, client, path, settings }: GlobeProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = canvas.current!;
    let closed = false;
    let resize: ResizeObserver | undefined;
    loadEarth()
      .then((maps) => {
        if (closed) return;
        const draw = createScene(element, maps);
        resize = new ResizeObserver(() => {
          draw({
            camera: home,
            settings,
            tick,
            client,
            path,
            seconds: tick * STEP,
            flat: false,
            rings: true,
            labels: false,
            selected: null,
          });
        });
        resize.observe(element);
        setFailed(false);
      })
      .catch(() => {
        if (!closed) setFailed(true);
      });
    return () => {
      closed = true;
      resize?.disconnect();
    };
  }, [tick, client, path, settings]);
  return (
    <div className="ob-sky">
      <canvas ref={canvas} role="img" aria-label="Земля и орбиты спутников" />
      {failed && <p role="alert">Карта временно недоступна</p>}
    </div>
  );
}
