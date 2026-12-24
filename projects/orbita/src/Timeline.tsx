import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { memo } from 'react';
import { Button, Segment, SegmentedControl } from 'ui';

import { time } from './format';
import { type Result } from './model/network';
import { STEP, TICKS, clients } from './model/orbits';

interface TimelineProps {
  tick: number;
  client: number;
  result: Result;
  playing: boolean;
  speed: number;
  onPlay: () => void;
  onSpeed: (value: number) => void;
  onSeek: (tick: number) => void;
  onChoose: (client: number) => void;
}

const Strips = memo(function Strips({ result }: { result: Result }) {
  return (
    <svg
      viewBox="0 0 720 60"
      width="100%"
      height="60"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      {result.reports.map(({ windows }, i) => (
        <g key={i}>
          <rect
            x="0"
            y={i * 20 + 5}
            width={TICKS}
            height="10"
            rx="2"
            fill="var(--o-chart)"
          />
          {windows.map((w) => (
            <rect
              key={w.start}
              x={w.start}
              y={i * 20 + 5}
              width={w.end - w.start}
              height="10"
              fill="var(--o-stop)"
            />
          ))}
        </g>
      ))}
    </svg>
  );
});

export function Timeline({
  tick,
  client,
  result,
  playing,
  speed,
  onPlay,
  onSpeed,
  onSeek,
  onChoose,
}: TimelineProps) {
  const action = playing ? 'Пауза' : 'Воспроизвести';
  return (
    <section className="ob-time" aria-label="Связь за сутки">
      <div className="ob-playback">
        <div className="ob-transport">
          <Button
            size="sm"
            variant="ghost"
            aria-label="На две минуты назад"
            title="На две минуты назад"
            onClick={() => onSeek((tick + TICKS - 1) % TICKS)}
          >
            <ChevronLeft />
          </Button>
          <Button
            size="sm"
            className="ob-play"
            aria-label={action}
            title={action}
            onClick={onPlay}
          >
            {playing ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label="На две минуты вперёд"
            title="На две минуты вперёд"
            onClick={() => onSeek((tick + 1) % TICKS)}
          >
            <ChevronRight />
          </Button>
        </div>
        <time>{time(tick)}</time>
        <SegmentedControl label="Скорость воспроизведения">
          {[1, 4, 16].map((n) => (
            <Segment key={n} active={speed === n} onClick={() => onSpeed(n)}>
              {n}×
            </Segment>
          ))}
        </SegmentedControl>
        <div className="ob-key">
          <span>
            <i />
            Связь есть
          </span>
          <span>
            <i />
            Перерыв
          </span>
        </div>
      </div>
      <div className="ob-chart">
        <div className="ob-names">
          {clients.map(({ id }, i) => (
            <Button
              size="sm"
              variant="ghost"
              key={id}
              onClick={() => onChoose(i)}
              aria-pressed={client === i}
              aria-label={'Выбрать ' + id}
            >
              {id}
            </Button>
          ))}
        </div>
        <div className="ob-tracks">
          <Strips result={result} />
          <i style={{ left: ((tick + 0.5) / TICKS) * 100 + '%' }} />
          <input
            type="range"
            aria-label="Время суток"
            aria-valuetext={time(tick)}
            min="0"
            max={TICKS - 1}
            value={tick}
            onChange={(e) => onSeek(+e.target.value)}
          />
          <div className="ob-hours">
            {[0, 3, 6, 9, 12, 15, 18, 21].map((hour) => {
              const at = (hour * 3600) / STEP;
              return (
                <Button
                  key={hour}
                  size="sm"
                  variant="ghost"
                  style={{ left: (hour / 24) * 100 + '%' }}
                  onClick={() => onSeek(at)}
                  aria-label={'Перейти к ' + time(at)}
                >
                  {time(at)}
                </Button>
              );
            })}
            <span>24:00</span>
          </div>
        </div>
      </div>
    </section>
  );
}
