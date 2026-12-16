import type { Challenge, ChallengeMember } from "./challenge.types";

// Sengaja tidak 100%, supaya satu latihan yang terlewat tidak langsung menggagalkan semuanya.
const GOAL_PORTION = 0.8;

/** Target bersama: 80% dari semua latihan di jadwal peserta minggu ini. */
export function challengeOf(members: Array<ChallengeMember>): Challenge {
  const total = (key: "done" | "planned") => members.reduce((sum, member) => sum + member[key], 0);
  return { goal: Math.ceil(total("planned") * GOAL_PORTION), done: total("done"), members };
}
