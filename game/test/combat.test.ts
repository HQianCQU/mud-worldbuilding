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

function combatWith(overrides: Partial<ConstructorParameters<typeof Combat>[0]> = {}) {
  return new Combat({
    hp: 42,
    maxHp: 42,
    pin: 4,
    weapon: "dao",
    armorName: "布衣",
    st: 6,
    qi: 8,
    enemy: "wolf",
    skills: ["hengzhan"],
    ...overrides,
  });
}

describe("战斗失败与终止", () => {
  it("无效动作不耗回合，敌方也不行动", () => {
    seedRng(3);
    const c = combatWith();
    c.distance = 2; // 劈砍只够 0–1
    const round = c.round;
    const enemyHp = c.enemy.hp;
    c.act("pi");
    expect(c.round).toBe(round);
    expect(c.enemy.hp).toBe(enemyHp);
    expect(c.log[c.log.length - 1]).toContain("距离不对");
  });

  it("最后一击后敌方不再行动", () => {
    for (let seed = 1; seed <= 30; seed++) {
      seedRng(seed);
      const c = combatWith();
      c.enemy.hp = 1;
      c.act("pi");
      if (c.result === "win") {
        expect(c.log[c.log.length - 1]).toContain("倒了下去");
        expect(c.log.filter(l => l.includes("饿狼扑上来"))).toHaveLength(0);
        return;
      }
    }
    throw new Error("没有找到能一击命中的种子");
  });

  it("首次归零给濒死选择，放弃进入失败出口", () => {
    for (let seed = 1; seed <= 40; seed++) {
      seedRng(seed);
      const c = combatWith({ hp: 1 });
      c.act("guard");
      if (c.nearDeath) {
        expect(c.result).toBeNull();
        c.attemptNearDeath("giveup");
        expect(c.result).toBe("captured");
        expect(c.nearDeath).toBe(false);
        return;
      }
    }
    throw new Error("没有找到会归零的种子");
  });

  it("二次归零不再循环，直接收场", () => {
    seedRng(5);
    const c = combatWith({ hp: 1 });
    c.usedNearDeath = true;
    c.act("guard");
    expect(c.nearDeath).toBe(false);
    expect(c.result).toBe("captured");
  });
});
