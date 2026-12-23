import { useEffect, useState } from 'react';
import { Button, Spinner } from 'ui';

import { gap, percent } from './format';
import { simulate, type Settings } from './model/network';
import { PER_PLANE } from './model/orbits';

const ranges = [2000, 2500, 3000, 3500];
const variants = [1, 2, 3].flatMap((stage) =>
  ranges.map((range) => ({ stage, range })),
);

interface Trial {
  settings: Settings;
  min: number;
  longest: number;
}
interface Props {
  settings: Settings;
  onApply: (settings: Settings) => void;
}

export function Study({ settings, onApply }: Props) {
  const [results, setResults] = useState<Trial[]>([]);
  const [choice, setChoice] = useState<number | null>(null);

  useEffect(() => {
    // Один вариант за задачу. Между итерациями браузер обрабатывает ввод.
    let i = 0;
    let timer = window.setTimeout(run, 0);
    function run() {
      const { stage, range } = variants[i++];
      const candidate = {
        ...settings,
        stage,
        range,
        disabled: settings.disabled.filter((id) => id < stage * PER_PLANE),
      };
      const { reports } = simulate(candidate);
      const trial = {
        settings: candidate,
        min: Math.min(...reports.map((r) => r.availability)),
        longest: Math.max(...reports.map((r) => r.maxGap)),
      };
      setResults((before) => [...before, trial]);
      if (i < variants.length) timer = window.setTimeout(run, 0);
    }
    return () => clearTimeout(timer);
  }, [settings]);

  if (results.length < variants.length)
    return (
      <div className="ob-calculating">
        <Spinner label="Расчёт вариантов" />
        Рассчитано {results.length} из {variants.length}
      </div>
    );
  const best = results.reduce((a, b) =>
    b.min > a.min || (b.min === a.min && b.longest < a.longest) ? b : a,
  );
  const selected = choice === null ? best : results[choice];
  return (
    <div className="ob-study">
      <p>
        В ячейках показана самая низкая доступность среди трёх терминалов.
        Выберите число спутников и дальность связи.
      </p>
      <div className="ob-matrix" role="group" aria-label="Варианты сети">
        <span>Шт. / км</span>
        {ranges.map((km) => (
          <strong key={km}>{km}</strong>
        ))}
        {results.map((item, i) => {
          const { stage, range } = item.settings;
          const count = stage * PER_PLANE;
          return (
            <div key={i} className="ob-cell">
              {i % ranges.length === 0 && <strong>{count}</strong>}
              <Button
                size="sm"
                variant="secondary"
                aria-label={
                  'Спутники — ' +
                  count +
                  ', ' +
                  range +
                  ' км, ' +
                  percent(item.min)
                }
                aria-pressed={item === selected}
                data-target={item.min >= 0.9}
                onClick={() => setChoice(i)}
              >
                {(item.min * 100).toFixed(1).replace('.', ',')}%
              </Button>
            </div>
          );
        })}
      </div>
      <p>
        <strong>
          {selected === best ? 'Лучший вариант' : 'Выбранный вариант'} ·{' '}
          {selected.settings.stage * PER_PLANE} шт. · {selected.settings.range}{' '}
          км
        </strong>
      </p>
      <p>
        Минимум за сутки — {percent(selected.min)}. Самый длинный перерыв —{' '}
        {gap(selected.longest)}. Фаза, выбор пути и отказы взяты из настроек.
      </p>
      <Button fullWidth size="sm" onClick={() => onApply(selected.settings)}>
        Показать на карте
      </Button>
    </div>
  );
}
