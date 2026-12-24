import {
  ArrowRight,
  ChevronRight,
  RadioTower,
  SatelliteDish,
} from 'lucide-react';
import { Button, Heading, Segment, SegmentedControl } from 'ui';

import { gap, percent, time } from './format';
import { type Result } from './model/network';
import { clients, nodeName } from './model/orbits';

interface TelemetryProps {
  tick: number;
  client: number;
  result: Result;
  onChoose: (id: number) => void;
  onSeek: (tick: number) => void;
}
export function Telemetry({
  tick,
  client,
  result,
  onChoose,
  onSeek,
}: TelemetryProps) {
  const { routes, windows, maxGap } = result.reports[client];
  const { path, reason, km } = routes[tick];
  const next = windows.find((w) => w.start > tick) ?? windows[0];
  const current = windows.find((w) => w.start <= tick && tick < w.end);
  return (
    <section className="ob-stats" aria-label="Состояние сети">
      <div className="ob-stat-head">
        <Heading level={2} size="h3">
          Терминалы
        </Heading>
        <span>За сутки</span>
      </div>
      <SegmentedControl label="Терминал" className="ob-clients">
        {clients.map(({ id, lat, lon }, i) => {
          const online = !!result.reports[i].routes[tick].path.length;
          return (
            <Segment key={id} active={client === i} onClick={() => onChoose(i)}>
              <i
                role="img"
                className={online ? '' : 'ob-off'}
                aria-label={online ? 'Есть связь' : 'Перерыв'}
              />
              <strong>{id}</strong>
              <span>
                {lat}° с. ш. · {lon}° в. д.
              </span>
              <b>{percent(result.reports[i].availability)}</b>
            </Segment>
          );
        })}
      </SegmentedControl>
      <div className="ob-route">
        <div className="ob-stat-head">
          <Heading level={2} size="h3">
            Маршрут {clients[client].id}
          </Heading>
          <span>{time(tick)}</span>
        </div>
        {path.length ? (
          <>
            <div className="ob-route-line" aria-label="Путь сигнала">
              {path.map((n, i) => (
                <span key={n}>
                  {i !== 0 && <ArrowRight />}
                  {i === 0 ? (
                    <SatelliteDish />
                  ) : i === path.length - 1 ? (
                    <RadioTower />
                  ) : null}
                  {nodeName(n)}
                </span>
              ))}
            </div>
            <dl>
              <div>
                <dt>Длина пути</dt>
                <dd>{Math.round(km).toLocaleString('ru-RU')} км</dd>
              </div>
              <div>
                <dt>Переходы</dt>
                <dd>{path.length - 1}</dd>
              </div>
            </dl>
          </>
        ) : (
          <div className="ob-disconnected">
            <strong>{reason}</strong>
            {current && (
              <span>
                Перерыв с {time(current.start)} до {time(current.end)}
              </span>
            )}
          </div>
        )}
        <div className="ob-gap">
          <span>Макс. перерыв</span>
          <strong>{gap(maxGap)}</strong>
        </div>
      </div>
      {next ? (
        <Button
          variant="ghost"
          className="ob-next"
          endIcon={<ChevronRight />}
          onClick={() => onSeek(next.start)}
        >
          К перерыву в {time(next.start)}
        </Button>
      ) : (
        <span>Связь без перерывов</span>
      )}
    </section>
  );
}
