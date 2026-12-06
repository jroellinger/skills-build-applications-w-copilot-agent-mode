import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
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
