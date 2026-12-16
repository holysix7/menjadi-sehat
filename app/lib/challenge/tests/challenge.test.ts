import { expect, test } from "vitest";
import { type ChallengeMember, challengeOf } from "@/lib/challenge";

const member = (done: number, planned: number): ChallengeMember => ({ id: "", name: "", isMe: false, done, planned });

test("target bersama 80% dari jadwal semua peserta, dibulatkan ke atas", () => {
  expect(challengeOf([member(4, 6), member(3, 6)])).toMatchObject({ goal: 10, done: 7 });
  expect(challengeOf([member(1, 6)])).toMatchObject({ goal: 5, done: 1 });
  expect(challengeOf([member(0, 0)])).toMatchObject({ goal: 0, done: 0 });
});
