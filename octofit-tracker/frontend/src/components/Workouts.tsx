import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Workout = {
  title?: string;
  reason?: string;
};

async function loadWorkoutSuggestions() {
  const userEmail = 'mona@example.com';
  return getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`);
}

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={loadWorkoutSuggestions}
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
