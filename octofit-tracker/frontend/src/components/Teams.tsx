import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name?: string;
  mascot?: string;
  members?: unknown[];
};

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      emptyText="No teams yet."
      getItems={(payload) => {
        const data = payload as { teams?: unknown[] };
        return Array.isArray(data.teams) ? data.teams : [];
      }}
      renderItem={(value) => {
        const team = value as Team;
        const memberCount = team.members?.length;
        return `${team.name ?? 'Team'}${team.mascot ? ` - ${team.mascot}` : ''}${typeof memberCount === 'number' ? ` - ${memberCount} members` : ''}`;
      }}
    />
  );
}
