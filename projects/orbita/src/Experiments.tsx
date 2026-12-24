import { Download, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Checkbox, Modal, Segment, SegmentedControl, Select } from 'ui';

import { download, gap, percent } from './format';
import {
  base,
  scenarios,
  simulate,
  toggleSatellite,
  type Settings,
  type Result,
} from './model/network';
import { PER_PLANE, clients, nodeName } from './model/orbits';
import { Study } from './Study';

interface SetupProps {
  settings: Settings;
  onApply: (settings: Settings) => void;
  onClose: () => void;
}

const strategies = [
  { label: 'Меньше переходов', value: 'hops' },
  { label: 'Короче путь', value: 'distance' },
  { label: 'Сохранять маршрут', value: 'stable' },
] as const;

export function Setup({ settings, onApply, onClose }: SetupProps) {
  const [draft, setDraft] = useState(settings);
  const count = draft.stage * PER_PLANE;
  const disabled = draft.disabled.filter((i) => i < count);
  return (
    <Modal
      open
      onClose={onClose}
      className="ob-modal"
      title="Настройки сети"
      description="Одна плоскость содержит 16 спутников на высоте 550 км."
      footer={
        <>
          <Button
            size="sm"
            variant="ghost"
            startIcon={<RotateCcw />}
            onClick={() => setDraft(base)}
          >
            Сбросить
          </Button>
          <Button size="sm" onClick={() => onApply({ ...draft, disabled })}>
            Применить
          </Button>
        </>
      }
    >
      <div className="ob-form">
        <div>Спутники на орбите</div>
        <SegmentedControl label="Спутники на орбите">
          {[1, 2, 3].map((n) => (
            <Segment
              key={n}
              active={draft.stage === n}
              onClick={() => setDraft({ ...draft, stage: n })}
            >
              {PER_PLANE * n}
            </Segment>
          ))}
        </SegmentedControl>
        <div className="ob-params">
          <Select
            label="Дальность связи"
            options={[1500, 2000, 2500, 3000, 3500, 4000, 5000].map((n) => ({
              value: String(n),
              label: n + ' км',
            }))}
            value={draft.range}
            onChange={(e) => setDraft({ ...draft, range: +e.target.value })}
          />
          <Select
            label="Фаза P2"
            options={[0, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20].map((n) => ({
              value: String(n),
              label: n.toLocaleString('ru-RU') + '°',
            }))}
            disabled={draft.stage < 2}
            value={draft.phase}
            onChange={(e) => setDraft({ ...draft, phase: +e.target.value })}
          />
        </div>
        <Select
          label="Выбор маршрута"
          value={draft.policy}
          options={[...strategies]}
          onChange={(e) =>
            setDraft({
              ...draft,
              policy: strategies.find((v) => v.value === e.target.value)!.value,
            })
          }
        />
        <Checkbox
          checked={draft.outage}
          onChange={(e) => setDraft({ ...draft, outage: e.target.checked })}
          label="Отказ по сценарию с 06:00"
          description="Из десяти заданных спутников отключатся только запущенные."
        />
        <details>
          <summary>Отключить вручную на сутки ({disabled.length})</summary>
          <SegmentedControl
            label="Отключённые спутники"
            className="ob-failures"
          >
            {Array.from({ length: count }, (_, i) => (
              <Segment
                key={i}
                active={disabled.includes(i)}
                onClick={() => setDraft(toggleSatellite(draft, i))}
              >
                {nodeName(i)}
              </Segment>
            ))}
          </SegmentedControl>
        </details>
      </div>
    </Modal>
  );
}

export function Compare({
  result,
  settings,
  onApply,
  onClose,
}: SetupProps & { result: Result }) {
  const [study, setStudy] = useState(false);
  const reference = useMemo(
    () =>
      scenarios.map((s) => ({ name: s.name, result: simulate(s.settings) })),
    [],
  );
  const best = Math.max(
    ...reference.map(({ result: r }) =>
      Math.min(...r.reports.map((v) => v.availability)),
    ),
  );
  return (
    <Modal
      open
      onClose={onClose}
      className="ob-modal ob-compare"
      title="Сравнение за сутки"
      description="Доля времени, когда сигнал от терминала доходит до Мурманска. Цель для каждого терминала — 90 %."
      footer={
        !study && (
          <Button
            variant="secondary"
            startIcon={<Download />}
            size="sm"
            onClick={() => download(result)}
          >
            Скачать текущий расчёт CSV
          </Button>
        )
      }
    >
      <SegmentedControl label="Режим сравнения">
        <Segment active={!study} onClick={() => setStudy(false)}>
          Сценарии
        </Segment>
        <Segment active={study} onClick={() => setStudy(true)}>
          Подбор сети
        </Segment>
      </SegmentedControl>
      {study ? (
        <Study settings={settings} onApply={onApply} />
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th scope="col">Сценарий</th>
                {clients.map((c) => (
                  <th key={c.id} scope="col">
                    {c.id}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[{ name: 'Сейчас', result }, ...reference].map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {row.result.reports.map((r, i) => (
                    <td
                      key={i}
                      className={r.availability < 0.9 ? 'ob-low' : ''}
                    >
                      {percent(r.availability)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Сейчас цель достигнута у{' '}
            {result.reports.filter((r) => r.availability >= 0.9).length} из 3
            терминалов. Самый длинный перерыв составляет{' '}
            {gap(Math.max(...result.reports.map((r) => r.maxGap)))}.
          </p>
          <p>
            Из четырёх сценариев лучший результат у полной группировки. Даже у
            терминала с самой слабой связью доступность достигает{' '}
            {percent(best)}.
          </p>
          <details>
            <summary>Как читать расчёт</summary>
            <p>
              На скорости 1× одна секунда соответствует двум минутам модели.
              Цветные полосы показывают связь каждого терминала за 720 таких
              шагов. Нажмите на полосу для перехода к нужному моменту.
            </p>
            <p>
              Выберите спутник на глобусе или в настройках, чтобы отключить его
              на сутки. Стрелки вращают глобус, клавиши + и − меняют масштаб.
              Значок прицела центрирует карту на выбранном терминале и шлюзе.
            </p>
            <p>
              Дальность ограничивает только межспутниковые линии. Земная станция
              видит спутник, когда тот находится как минимум на 10° выше
              горизонта.
            </p>
          </details>
        </>
      )}
    </Modal>
  );
}
