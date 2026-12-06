import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { Activity, Team, User, Workout } from '../src/models/index.js';

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 60_000);
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await Promise.all([Activity.deleteMany({}), Team.deleteMany({}), User.deleteMany({}), Workout.deleteMany({})]);
});

async function createUserAndTeam() {
  const team = await Team.create({ name: 'Mona team', mascot: 'Mona', members: [] });
  const user = await User.create({ name: 'Mona', email: 'mona@example.com', team: team._id, fitnessGoal: 'endurance' });
  return { user, team };
}

describe('Additional API behavior', () => {
  it('rejects invalid team details without creating a team', async () => {
    for (const body of [
      { name: 'Octocats', mascot: '  ' },
      { name: 'Octocats', mascot: 'Mona', members: ['not-an-id'] },
      { name: 'Octocats', mascot: 'Mona', members: 'not-an-array' },
    ]) {
      expect((await request(app).post('/api/teams').send(body)).status).toBe(400);
    }
    expect(await Team.countDocuments()).toBe(0);
  });

  it('creates teams with no members when members are omitted', async () => {
    const response = await request(app).post('/api/teams').send({ name: 'Octocats', mascot: 'Mona' });
    expect(response.status).toBe(201);
    expect(response.body.team.members).toEqual([]);
  });

  it('includes teams without activities and returns an empty leaderboard when there are no teams', async () => {
    const empty = await request(app).get('/api/leaderboard');
    expect(empty.status).toBe(200);
    expect(empty.body.leaderboard).toEqual([]);

    await Team.create({ name: 'Octocats', mascot: 'Mona' });
    const response = await request(app).get('/api/leaderboard');
    expect(response.status).toBe(200);
    expect(response.body.leaderboard).toEqual([{ teamName: 'Octocats', totalPoints: 0, rank: 1 }]);
  });

  it('prioritizes the fitness goal and falls back to the latest activity when needed', async () => {
    const { user, team } = await createUserAndTeam();
    await Activity.create([
      { user: user._id, team: team._id, type: 'yoga', minutes: 20, points: 20, occurredAt: new Date('2026-01-01') },
      { user: user._id, team: team._id, type: 'strength', minutes: 20, points: 20, occurredAt: new Date('2026-01-02') },
    ]);
    await Workout.create([
      { title: 'Yoga', focus: 'yoga', minutes: 20, difficulty: 'easy' },
      { title: 'Strength Circuit', focus: 'strength', minutes: 30, difficulty: 'moderate' },
      { title: 'Intervals', focus: 'endurance', minutes: 30, difficulty: 'moderate' },
    ]);

    const goalResponse = await request(app).get('/api/workouts/suggestions/mona%40example.com');
    expect(goalResponse.status).toBe(200);
    expect(goalResponse.body.suggestions[0]).toMatchObject({ title: 'Intervals', reason: expect.stringMatching(/endurance/i) });

    await Workout.deleteOne({ focus: 'endurance' });
    const fallbackResponse = await request(app).get('/api/workouts/suggestions/mona%40example.com');
    expect(fallbackResponse.status).toBe(200);
    expect(fallbackResponse.body.suggestions[0]).toMatchObject({ title: 'Strength Circuit', reason: expect.stringMatching(/strength/i) });
  });

  it('returns no suggestions when neither the goal nor activity matches a workout', async () => {
    await createUserAndTeam();
    await Workout.create({ title: 'Yoga', focus: 'yoga', minutes: 20, difficulty: 'easy' });
    const response = await request(app).get('/api/workouts/suggestions/mona%40example.com');
    expect(response.status).toBe(200);
    expect(response.body.suggestions).toEqual([]);
  });
});
