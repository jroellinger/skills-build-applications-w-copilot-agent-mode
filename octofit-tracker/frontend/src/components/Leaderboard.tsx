import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  rank?: number;
  teamName?: string;
  totalPoints?: number;
};

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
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
