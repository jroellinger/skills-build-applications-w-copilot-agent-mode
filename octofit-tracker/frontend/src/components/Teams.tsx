import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Team = {
  name?: string;
  mascot?: string;
  members?: unknown[];
};

async function loadTeams() {
  return getJson<{ teams: Team[] }>('/api/teams');
}

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      load={loadTeams}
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
