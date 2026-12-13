import { describe, expect, it } from "vitest";
import { XIANGZHONG } from "../src/data/identity";
import { type Qualifications, quote, redeem } from "../src/guidance";
import { awardPoints, earnedPointSources, migrateLegacyGrants, syncIdentity } from "../src/rewards";

function emptyQ(): Qualifications {
  return { version: 0, balance: 0, unlocked: [], identities: [], granted: [] };
}

describe("成就点数与身份补缺", () => {
  it("未显现不可买", () => {
    const { q } = syncIdentity(emptyQ(), XIANGZHONG, { witnessed: [], evidence: [] });
    expect(q.identities[0].visible).toBe(false);
    expect(quote(q, XIANGZHONG.id)).toBeNull();
  });

  it("7 点报价在拿到 5 点缺项后降到 2", () => {
    const witnessed = XIANGZHONG.witnessed.map(w => w.id);
    let { q } = syncIdentity(emptyQ(), XIANGZHONG, { witnessed, evidence: [] });
    expect(quote(q, XIANGZHONG.id)?.cost).toBe(7);
    q = syncIdentity(q, XIANGZHONG, { witnessed, evidence: ["liupo_token"] }).q;
    expect(quote(q, XIANGZHONG.id)?.cost).toBe(2);
  });

  it("余额 12 重复确认只减到 10", () => {
    const witnessed = XIANGZHONG.witnessed.map(w => w.id);
    let { q } = syncIdentity(emptyQ(), XIANGZHONG, { witnessed, evidence: [] });
    q = { ...q, balance: 12 };
    const offer = quote(q, XIANGZHONG.id);
    expect(offer?.cost).toBe(7);
    // 先拿到一个 5 点缺项，报价变 2
    q = syncIdentity(q, XIANGZHONG, { witnessed, evidence: ["liupo_token"] }).q;
    const offer2 = quote(q, XIANGZHONG.id);
    expect(offer2?.cost).toBe(2);
    const first = redeem(q, offer2);
    expect(first?.balance).toBe(10);
    // 用同一份旧报价重复确认，版本已变，拒绝且不再扣
    expect(redeem(first as Qualifications, offer2)).toBeNull();
    expect(first?.balance).toBe(10);
  });

  it("旧档不重复发点", () => {
    const legacy: Qualifications = {
      ...emptyQ(),
      balance: 7,
      legacyPoints: true,
      granted: [],
    };
    const earned = earnedPointSources({
      achievements: ["ach_wolf_win", "ach_echo_iron", "ach_echo_old"],
      endings: ["end_shoufeng"],
    });
    const legacyEarned = ["ach_echo_iron"];
    const migrated = migrateLegacyGrants(legacy, legacyEarned);
    const once = awardPoints(migrated, legacyEarned);
    expect(once.awarded).toEqual([]);
    expect(once.q.balance).toBe(7);
    expect(once.q.granted).toEqual(legacyEarned);
    const twice = awardPoints(once.q, legacyEarned);
    expect(twice.awarded).toEqual([]);
    expect(twice.q.balance).toBe(7);
    // 旧档之后的新成就仍然发点
    const later = awardPoints(once.q, ["ach_wolf_win"]);
    expect(later.awarded).toEqual(["ach_wolf_win"]);
    expect(later.q.balance).toBe(9);
  });

  it("同一来源只发一次点", () => {
    const q = emptyQ();
    const once = awardPoints(q, ["ach_wolf_win"]);
    expect(once.awarded).toEqual(["ach_wolf_win"]);
    expect(once.q.balance).toBe(2);
    const twice = awardPoints(once.q, ["ach_wolf_win"]);
    expect(twice.awarded).toEqual([]);
    expect(twice.q.balance).toBe(2);
  });
});

it("两证齐全免费解锁，重看结算不发第二次点数", () => {
  const facts = { witnessed: XIANGZHONG.witnessed.map(w => w.id), evidence: ["liupo_token", "xiang_roster"] };
  const q = syncIdentity(emptyQ(), XIANGZHONG, facts).q;
  const offer = quote(q, XIANGZHONG.id);
  expect(offer?.cost).toBe(0);
  const unlocked = redeem(q, offer)!;
  expect(unlocked.unlocked).toContain(XIANGZHONG.id);
  expect(unlocked.balance).toBe(0);
  const once = awardPoints(unlocked, ["any_ending"]).q;
  expect(awardPoints(once, ["any_ending"]).q.balance).toBe(3);
});
