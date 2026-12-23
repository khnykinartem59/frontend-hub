import {
  Crosshair,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Tags,
  Orbit,
  X,
} from 'lucide-react';
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { Button, Segment, SegmentedControl, Spinner } from 'ui';

import { failed, type Settings } from '../model/network';
import {
  DEG,
  GATEWAY,
  PER_PLANE,
  STEP,
  TICKS,
  clients,
  nodeName,
} from '../model/orbits';

import { loadEarth } from './earth';
import { createScene, home, colors, type Hit } from './scene';

interface GlobeProps {
  running: boolean;
  speed: number;
  tick: number;
  settings: Settings;
  path: number[];
  client: number;
  active: number;
  onStep: (tick: number) => void;
  onChoose: (client: number) => void;
  onToggle: (id: number) => void;
  onPause: () => void;
}

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export function Globe({
  running,
  speed,
  tick,
  settings,
  path,
  client,
  active,
  onStep,
  onChoose,
  onToggle,
  onPause,
}: GlobeProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef({ ...home });
  const drag = useRef<{
    x: number;
    y: number;
    lon: number;
    lat: number;
    id: number;
  } | null>(null);
  const hits = useRef<Hit[]>([]);
  const render = useRef<ReturnType<typeof createScene> | null>(null);
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>(
    'loading',
  );
  const [attempt, setAttempt] = useState(0);
  const [flat, setFlat] = useState(false);
  const [labels, setLabels] = useState(false);
  const [rings, setRings] = useState(true);
  const [spin, setSpin] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const progress = useRef(0);

  const paint = useEffectEvent((seconds: number) => {
    if (!render.current) return;
    hits.current = render.current({
      camera: camera.current,
      flat,
      rings,
      labels,
      settings,
      tick,
      seconds,
      client,
      selected,
      path,
    });
  });

  useEffect(() => {
    let pending = true;
    const element = canvas.current!;
    loadEarth()
      .then((maps) => {
        if (!pending) return;
        render.current = createScene(element, maps);
        setStatus('ready');
      })
      .catch(() => {
        if (pending) setStatus('error');
      });
    return () => {
      pending = false;
      render.current = null;
    };
  }, [attempt]);

  const refresh = useEffectEvent(() => paint((tick + progress.current) * STEP));
  const invalidate = useRef<() => void>(() => {});
  const advance = useEffectEvent((elapsed: number) => {
    const cam = camera.current;
    if (!flat && cam.spin && !drag.current) cam.lon += elapsed * 0.077;
    progress.current += elapsed * speed;
    const steps = Math.floor(progress.current);
    progress.current -= steps;
    const next = (tick + steps) % TICKS;
    if (steps) onStep(next);
    paint((next + progress.current) * STEP);
  });

  useEffect(() => {
    if (status === 'loading') return;
    let frame = 0;
    let last = performance.now();
    function draw(now: number) {
      frame = 0;
      if (running) {
        advance(clamp((now - last) / 1000, 0, 0.2));
        last = now;
        frame = requestAnimationFrame(draw);
      } else refresh();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    invalidate.current = schedule;
    const observer = new ResizeObserver(schedule);
    observer.observe(canvas.current!);
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      invalidate.current = () => {};
    };
  }, [running, status]);

  useEffect(() => {
    if (!running) progress.current = 0;
    invalidate.current();
  }, [tick, flat, rings, labels, running, settings, selected, client, path]);

  function auto(value: boolean) {
    camera.current.spin = value;
    setSpin(value);
    invalidate.current();
  }
  function zoom(amount: number) {
    camera.current.zoom = clamp(camera.current.zoom + amount, 0.75, 2.5);
    invalidate.current();
  }
  function aim(atClient: boolean) {
    camera.current = atClient
      ? {
          lon: ((clients[client].lon + 33) * DEG) / 2,
          lat: 64 * DEG,
          zoom: 1.5,
          spin: false,
        }
      : { ...home };
    setFlat(false);
    auto(!atClient);
  }
  function turn(lon: number, lat: number) {
    camera.current.lon = lon;
    camera.current.lat = clamp(lat, -Math.PI / 2, Math.PI / 2);
    auto(false);
  }
  function hitAt(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    let distance = e.pointerType === 'touch' ? 20 : 12;
    let id: null | number = null;
    for (const hit of hits.current) {
      const diff = Math.hypot(
        hit.x - e.clientX + box.left,
        hit.y - e.clientY + box.top,
      );
      if (diff < distance) {
        id = hit.id;
        distance = diff;
      }
    }
    return id;
  }
  const fault = selected !== null && failed(selected, tick, settings);
  const manual = selected !== null && settings.disabled.includes(selected);
  const locked =
    selected !== null && failed(selected, tick, { ...settings, disabled: [] });
  return (
    <div className="ob-sky">
      <canvas
        ref={canvas}
        role="img"
        tabIndex={0}
        aria-label={
          flat
            ? 'Развёртка Земли со спутниками'
            : 'Земля и спутники. Стрелки вращают, плюс и минус меняют масштаб, Home возвращает исходный вид.'
        }
        onKeyDown={(e) => {
          if (flat) return;
          const { lat, lon } = camera.current;
          switch (e.key) {
            case 'ArrowUp':
              turn(lon, lat + 0.12);
              break;
            case 'ArrowDown':
              turn(lon, lat - 0.12);
              break;
            case 'ArrowLeft':
              turn(lon - 0.12, lat);
              break;
            case 'ArrowRight':
              turn(lon + 0.12, lat);
              break;
            case '+':
            case '=':
              zoom(0.2);
              break;
            case '-':
              zoom(-0.2);
              break;
            case 'Home':
              aim(false);
              break;
            default:
              return;
          }
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const { lat, lon } = camera.current;
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            lat,
            lon,
            id: e.pointerId,
          };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start) {
            e.currentTarget.style.cursor =
              hitAt(e) !== null ? 'pointer' : flat ? 'default' : 'grab';
          } else if (start.id === e.pointerId && !flat) {
            const dx = e.clientX - start.x,
              dy = e.clientY - start.y;
            if (Math.hypot(dx, dy) > 3) {
              const size =
                0.36 *
                Math.min(
                  e.currentTarget.clientWidth,
                  e.currentTarget.clientHeight,
                ) *
                camera.current.zoom;
              turn(start.lon - dx / size, start.lat + dy / size);
            }
          }
        }}
        onLostPointerCapture={(e) => {
          if (drag.current?.id === e.pointerId) drag.current = null;
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          if (start?.id !== e.pointerId) return;
          drag.current = null;
          if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) return;
          const id = hitAt(e);
          if (id !== null && id > GATEWAY) onChoose(id - GATEWAY - 1);
          else {
            setSelected(id);
            if (id !== null) onPause();
          }
        }}
      />
      {status !== 'ready' && (
        <div className="ob-loading">
          {status === 'loading' ? (
            <Spinner size="lg" label="Загружается карта Земли" />
          ) : (
            <>
              Не удалось загрузить карту.
              <Button
                onClick={() => {
                  setStatus('loading');
                  setAttempt((a) => a + 1);
                }}
                variant="secondary"
              >
                Повторить
              </Button>
            </>
          )}
        </div>
      )}
      <div className="ob-top">
        <span className="ob-live">
          <i /> Активны {active} из {settings.stage * PER_PLANE}
        </span>
        <SegmentedControl label="Вид Земли">
          <Segment active={!flat} onClick={() => setFlat(false)}>
            3D
          </Segment>
          <Segment active={flat} onClick={() => setFlat(true)}>
            2D
          </Segment>
        </SegmentedControl>
      </div>
      <div className="ob-tools">
        {!flat && (
          <>
            <Button
              size="sm"
              variant="secondary"
              aria-label="Приблизить"
              title="Приблизить"
              onClick={() => zoom(0.25)}
            >
              <Plus />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              aria-label="Отдалить"
              title="Отдалить"
              onClick={() => zoom(-0.25)}
            >
              <Minus />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              aria-label="Вернуть исходный вид"
              title="Вернуть исходный вид"
              onClick={() => aim(false)}
            >
              <RotateCcw />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              aria-label="Автовращение"
              aria-pressed={spin}
              title="Автовращение при воспроизведении"
              onClick={() => auto(!spin)}
            >
              <RotateCw />
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="secondary"
          title="Навести на терминал"
          aria-label="Навести на терминал"
          onClick={() => aim(true)}
        >
          <Crosshair />
        </Button>
      </div>
      {selected !== null && selected < settings.stage * PER_PLANE && (
        <div className="ob-inspect">
          <strong>
            {nodeName(selected)} · P{Math.floor(selected / PER_PLANE) + 1}
          </strong>
          <span>{fault ? 'Отключён' : 'Активен'} · 550 км</span>
          {locked ? (
            <span>Отказ по сценарию</span>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onToggle(selected);
                setSelected(null);
              }}
            >
              {manual ? 'Включить' : 'Отключить'}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            aria-label="Скрыть спутник"
            onClick={() => setSelected(null)}
          >
            <X />
          </Button>
        </div>
      )}
      <div className="ob-bottom">
        <div className="ob-key">
          {colors.slice(0, settings.stage).map((color, i) => (
            <span key={color}>
              <i style={{ background: color }} />P{i + 1}
            </span>
          ))}
        </div>
        <div className="ob-layers">
          <Button
            variant="secondary"
            size="sm"
            aria-label="Орбиты"
            title="Орбиты"
            aria-pressed={rings}
            onClick={() => setRings(!rings)}
          >
            <Orbit />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Подписи спутников"
            title="Подписи спутников"
            aria-pressed={labels}
            onClick={() => setLabels(!labels)}
          >
            <Tags />
          </Button>
        </div>
      </div>
    </div>
  );
}
