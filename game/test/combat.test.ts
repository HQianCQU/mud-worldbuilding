import { describe, expect, it } from "vitest";
import { Combat } from "../src/combat";
import { seedRng } from "../src/random";

function run(seed: number, actions: string[]) {
  seedRng(seed);
  const c = new Combat({
    hp: 42,
    maxHp: 42,
    pin: 4,
    weapon: "dao",
    armorName: "布衣",
    st: 6,
    qi: 8,
    enemy: "wolf",
    skills: ["hengzhan"],
  });
  for (const action of actions) {
    if (c.result) {
      break;
    }
    c.act(action);
  }
  return { log: c.log, snapshot: c.snapshot(), result: c.result };
}

describe("战斗规则", () => {
  it("同种子得到同一串结果", () => {
    const actions = ["pi", "pi", "hengzhan", "pi", "pi"];
    expect(run(7, actions)).toEqual(run(7, actions));
  });

  it("初态由调用方注入", () => {
    const c = new Combat({
      hp: 30,
      maxHp: 42,
      pin: 2,
      weapon: "gong",
      armorName: "轻甲",
      st: 4,
      qi: 6,
      enemy: "wolf",
    });
    expect(c.player.hp).toBe(30);
    expect(c.player.weapon.id).toBe("gong");
    expect(c.snapshot().enemyHp).toBe(c.enemy.maxHp);
  });

  it("快照可以完整恢复", () => {
    const first = run(11, ["pi", "pi"]);
    const c = new Combat({
      hp: 42,
      maxHp: 42,
      pin: 4,
      weapon: "dao",
      armorName: "布衣",
      st: 6,
      qi: 8,
      enemy: "wolf",
      skills: ["hengzhan"],
    });
    c.restore(first.snapshot);
    expect(c.snapshot()).toEqual(first.snapshot);
  });
});
