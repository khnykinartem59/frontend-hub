import { Text } from 'ui';

import { formatDate, formatMoney, localDate, type Goal } from './finance';

export function GoalProgress({ goal }: { goal: Goal }) {
  const progress = Math.min(100, Math.floor((goal.saved / goal.target) * 100));
  const overdue = Boolean(
    goal.deadline &&
    goal.deadline < localDate() &&
    !goal.done &&
    goal.saved < goal.target,
  );

  return (
    <div className="finwise__goal-progress">
      <progress aria-label={goal.title} max={100} value={progress} />
      <Text size="xs" tone="muted">
        {formatMoney(goal.saved)} из {formatMoney(goal.target)} · {progress}%
      </Text>
      {goal.deadline && (
        <Text
          className={overdue ? 'finwise__expense' : undefined}
          size="xs"
          tone="muted"
        >
          {overdue ? 'Срок истёк' : 'Срок'} · {formatDate(goal.deadline)}
        </Text>
      )}
    </div>
  );
}
