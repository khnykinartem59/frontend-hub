import { type Result } from './model/network';
import { STEP, clients, nodeName } from './model/orbits';

export function time(tick: number) {
  const minutes = (tick * STEP) / 60;
  return [Math.floor(minutes / 60), minutes % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export const percent = (share: number) =>
  (100 * share).toFixed(2).replace('.', ',') + ' %';
export const gap = (seconds: number) =>
  (seconds >= 3600 ? Math.floor(seconds / 3600) + ' ч ' : '') +
  (seconds % 3600) / 60 +
  ' мин';

export function download(result: Result) {
  const lines = ['Время;Терминал;Активные спутники;Состояние;Путь;Длина (км)'];
  result.counts.forEach((count, tick) => {
    result.reports.forEach((report, i) => {
      const { reason, path, km } = report.routes[tick];
      lines.push(
        [
          time(tick),
          clients[i].id,
          count,
          reason,
          path.map(nodeName).join(' → '),
          path.length ? Math.round(km) : '',
        ].join(';'),
      );
    });
  });
  const file = new Blob(['\ufeff' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'orbita.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
