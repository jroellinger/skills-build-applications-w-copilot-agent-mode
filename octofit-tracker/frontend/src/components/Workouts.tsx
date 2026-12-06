import { CapabilityCard } from './CapabilityCard.js';

type Workout = {
  title?: string;
  reason?: string;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path={`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`}
      emptyText="No workout suggestions yet."
      getItems={(payload) => {
        const data = payload as { suggestions?: unknown[] };
        return Array.isArray(data.suggestions) ? data.suggestions : [];
      }}
      renderItem={(value) => {
        const workout = value as Workout;
        return `${workout.title ?? 'Workout'}${workout.reason ? ` - ${workout.reason}` : ''}`;
      }}
    />
  );
}
