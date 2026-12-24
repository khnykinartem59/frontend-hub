import '@fontsource-variable/manrope';
import '@fontsource-variable/unbounded';
import {
  ChartNoAxesColumn,
  Maximize,
  Minimize,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Heading, Select } from 'ui';

import { Compare, Setup } from './Experiments';
import { Globe } from './globe/Globe';
import {
  base,
  scenarios,
  simulate,
  toggleSatellite,
  type Settings,
} from './model/network';
import { Telemetry } from './Telemetry';
import { Timeline } from './Timeline';
import './orbita.css';

function matchScenario(settings: Settings) {
  return scenarios.findIndex(
    ({ settings: s }) =>
      !settings.disabled.length &&
      s.stage === settings.stage &&
      s.range === settings.range &&
      s.outage === settings.outage &&
      s.policy === settings.policy &&
      s.phase === settings.phase,
  );
}

export function App() {
  const [settings, setSettings] = useState(base);
  const result = useMemo(() => simulate(settings), [settings]);
  const [tick, setTick] = useState(180);
  const [client, setClient] = useState(0);
  const [playing, setPlaying] = useState(
    () =>
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [speed, setSpeed] = useState(1);
  const [panel, setPanel] = useState<'setup' | 'compare' | null>(null);
  const [full, setFull] = useState(false);
  const [fullError, setFullError] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const index = matchScenario(settings);
  const options = scenarios.map(({ name }, i) => ({
    label: name,
    value: String(i),
    disabled: false,
  }));
  if (index === -1)
    options.push({ label: 'Своя конфигурация', value: '-1', disabled: true });

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function motion() {
      if (media.matches) setPlaying(false);
    }
    function screen() {
      setFull(document.fullscreenElement === root.current);
    }
    media.addEventListener('change', motion);
    document.addEventListener('fullscreenchange', screen);
    return () => {
      media.removeEventListener('change', motion);
      document.removeEventListener('fullscreenchange', screen);
    };
  }, []);

  async function expand() {
    setFullError(false);
    try {
      if (full) await document.exitFullscreen();
      else await root.current!.requestFullscreen();
    } catch {
      setFullError(true);
    }
  }
  function seek(value: number) {
    setTick(value);
    setPlaying(false);
  }
  const close = () => setPanel(null);
  function apply(values: Settings) {
    setSettings(values);
    close();
  }
  const expandLabel = full ? 'Свернуть' : 'На весь экран';
  return (
    <div ref={root} className="orbita">
      <div className="ob-board">
        <div className="ob-head">
          <Heading level={1}>Орбита</Heading>
          <Select
            className="ob-scenario"
            options={options}
            value={index}
            aria-label="Сценарий"
            onChange={(e) => setSettings(scenarios[+e.target.value].settings)}
          />
          <div className="ob-actions">
            <Button
              variant="secondary"
              size="sm"
              aria-label="Настройки сети"
              title="Настройки сети"
              startIcon={<SlidersHorizontal />}
              onClick={() => setPanel('setup')}
            >
              Настроить
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Сравнить сценарии"
              title="Сравнить сценарии"
              startIcon={<ChartNoAxesColumn />}
              onClick={() => setPanel('compare')}
            >
              Сравнить
            </Button>
            {typeof document !== 'undefined' && document.fullscreenEnabled && (
              <Button
                size="sm"
                variant="ghost"
                aria-label={expandLabel}
                title={expandLabel}
                onClick={expand}
              >
                {full ? <Minimize /> : <Maximize />}
              </Button>
            )}
          </div>
        </div>
        {fullError && (
          <div role="alert">Браузер запретил полноэкранный режим.</div>
        )}
        <div className="ob-workspace">
          <Globe
            settings={settings}
            tick={tick}
            client={client}
            active={result.counts[tick]}
            path={result.reports[client].routes[tick].path}
            running={playing && panel === null}
            speed={speed}
            onStep={setTick}
            onPause={() => setPlaying(false)}
            onChoose={setClient}
            onToggle={(id) => setSettings(toggleSatellite(settings, id))}
          />
          <Telemetry
            tick={tick}
            result={result}
            client={client}
            onChoose={setClient}
            onSeek={seek}
          />
          <Timeline
            tick={tick}
            client={client}
            result={result}
            playing={playing}
            speed={speed}
            onPlay={() => setPlaying(!playing)}
            onSpeed={setSpeed}
            onSeek={seek}
            onChoose={setClient}
          />
        </div>
      </div>
      {panel === 'setup' && (
        <Setup settings={settings} onClose={close} onApply={apply} />
      )}
      {panel === 'compare' && (
        <Compare
          settings={settings}
          result={result}
          onClose={close}
          onApply={apply}
        />
      )}
    </div>
  );
}
