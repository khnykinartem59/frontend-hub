import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button, Checkbox, Modal, Segment, SegmentedControl, Select } from 'ui';

import { base, toggleSatellite, type Settings } from './model/network';
import { PER_PLANE, nodeName } from './model/orbits';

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
