import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

async function loadActivities() {
  return getJson<{ activities: Activity[] }>('/api/activities');
}

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      load={loadActivities}
      emptyText="No activities yet."
      getItems={(payload) => {
        const data = payload as { activities?: unknown[] };
        return Array.isArray(data.activities) ? data.activities : [];
      }}
      renderItem={(value) => {
        const activity = value as Activity;
        return `${activity.type ?? 'Activity'}${typeof activity.minutes === 'number' ? ` - ${activity.minutes} minutes` : ''}${typeof activity.points === 'number' ? ` - ${activity.points} points` : ''}`;
      }}
    />
  );
}
