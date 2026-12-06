import { Activity, Team, User, Workout } from '../models/index.js';
import { isValidObjectId } from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || !type.trim()
    || typeof minutes !== 'number'
    || !Number.isInteger(minutes)
    || minutes < 1
  ) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  if (!isValidObjectId(userId) || !isValidObjectId(teamId)) {
    throw Object.assign(new Error('Invalid activity reference'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);

  if (!user || !team) {
    throw Object.assign(new Error('Activity references must exist'), { status: 400 });
  }

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const { name, mascot, members } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };

  if (
    (name !== undefined && typeof name !== 'string')
    || (mascot !== undefined && typeof mascot !== 'string')
    || (members !== undefined && (!Array.isArray(members)
      || members.some((member) => typeof member !== 'string' || !isValidObjectId(member))))
  ) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const team = new Team({ name, mascot, members });
  const error = team.validateSync();
  if (error) {
    throw Object.assign(error, { status: 400 });
  }

  return team.save();
}

export async function getLeaderboard() {
  const teams = await Team.aggregate<{ teamName: string; totalPoints: number }>([
    {
      $lookup: {
        from: Activity.collection.name,
        localField: '_id',
        foreignField: 'team',
        as: 'activities',
      },
    },
    { $project: { teamName: '$name', totalPoints: { $sum: '$activities.points' } } },
    { $sort: { totalPoints: -1, teamName: 1, _id: 1 } },
    { $project: { _id: 0, teamName: 1, totalPoints: 1 } },
  ]);
  return teams.map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const goalWorkouts = await Workout.find({ focus: user.fitnessGoal })
    .collation({ locale: 'en', strength: 2 }).lean();
  if (goalWorkouts.length > 0) {
    return goalWorkouts.map((workout) => ({
      ...workout,
      reason: `Matches your ${user.fitnessGoal} fitness goal.`,
    }));
  }

  const latestActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1, _id: -1 }).lean();
  if (!latestActivity) {
    return [];
  }

  const activityWorkouts = await Workout.find({ focus: latestActivity.type })
    .collation({ locale: 'en', strength: 2 }).lean();
  return activityWorkouts.map((workout) => ({
    ...workout,
    reason: `Matches your recent ${latestActivity.type} activity.`,
  }));
}

export { User };
