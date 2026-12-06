import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  rank?: number;
  teamName?: string;
  totalPoints?: number;
};

async function loadLeaderboard() {
  return getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
}

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      load={loadLeaderboard}
      emptyText="No leaderboard scores yet."
      getItems={(payload) => {
        const data = payload as { leaderboard?: unknown[] };
        return Array.isArray(data.leaderboard) ? data.leaderboard : [];
      }}
      renderItem={(value) => {
        const entry = value as LeaderboardEntry;
        return `${typeof entry.rank === 'number' ? `#${entry.rank} ` : ''}${entry.teamName ?? 'Team'} - ${entry.totalPoints ?? 0} points`;
      }}
    />
  );
}
