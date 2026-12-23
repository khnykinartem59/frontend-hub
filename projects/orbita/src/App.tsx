import '@fontsource-variable/manrope';
import '@fontsource-variable/unbounded';
import { useMemo, useState } from 'react';
import { Heading, Select } from 'ui';

import { Globe } from './globe/Globe';
import { base, scenarios, simulate, type Settings } from './model/network';
import { Telemetry } from './Telemetry';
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
  const index = matchScenario(settings);
  const options = scenarios.map(({ name }, i) => ({
    label: name,
    value: String(i),
    disabled: false,
  }));
  if (index === -1)
    options.push({ label: 'Своя конфигурация', value: '-1', disabled: true });

  return (
    <div className="orbita">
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
        </div>
        <div className="ob-workspace">
          <Globe
            client={client}
            tick={tick}
            settings={settings}
            path={result.reports[client].routes[tick].path}
          />
          <Telemetry
            tick={tick}
            result={result}
            client={client}
            onChoose={setClient}
            onSeek={setTick}
          />
        </div>
      </div>
    </div>
  );
}
