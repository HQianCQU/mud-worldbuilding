import { type Skill, SKILLS } from "./data/skills";
import { randomInt } from "./random";

export type WeaponId = "dao" | "gong" | "jian" | "shuo" | "gun" | "quan";

export type MoveFx = "guard" | "step" | "escape";

export type Move = {
  id: string;
  name: string;
  hint: string;
  minRange: number;
  maxRange: number;
  acc: number;
  mult: number;
  costSt?: number;
  costQi?: number;
  fx?: MoveFx;
  step?: number;
};

export type Weapon = {
  id: WeaponId;
  name: string;
  base: number;
  moves: Move[];
};

const guardMove: Move = {
  id: "guard",
  name: "守",
  hint: "减伤，等它先动",
  minRange: 0,
  maxRange: 2,
  acc: 0,
  mult: 0,
  fx: "guard",
};

export const WEAPONS: Record<WeaponId, Weapon> = {
  dao: {
    id: "dao",
    name: "刀",
    base: 6,
    moves: [
      { id: "pi", name: "劈砍", hint: "中近 · 稳", minRange: 0, maxRange: 1, acc: 2, mult: 1.0 },
      { id: "tuo", name: "拖刀", hint: "贴身 · 重", minRange: 0, maxRange: 0, acc: 0, mult: 1.35, costSt: 1 },
      guardMove,
    ],
  },
  gong: {
    id: "gong",
    name: "弓",
    base: 5,
    moves: [
      { id: "she", name: "射", hint: "中远 · 稳", minRange: 1, maxRange: 2, acc: 2, mult: 1.0 },
      { id: "sushe", name: "速射", hint: "中远 · 两箭", minRange: 1, maxRange: 2, acc: 1, mult: 0.75, costSt: 1 },
      guardMove,
    ],
  },
  jian: {
    id: "jian",
    name: "剑",
    base: 5,
    moves: [
      { id: "kuaijian", name: "快剑", hint: "近 · 快", minRange: 0, maxRange: 1, acc: 3, mult: 0.9 },
      { id: "pofang", name: "破防", hint: "近 · 重", minRange: 0, maxRange: 1, acc: 1, mult: 1.25, costSt: 1 },
      guardMove,
    ],
  },
  shuo: {
    id: "shuo",
    name: "槊",
    base: 7,
    moves: [
      { id: "ci", name: "刺", hint: "中远 · 先手", minRange: 1, maxRange: 2, acc: 2, mult: 1.0 },
      { id: "hengsao", name: "横扫", hint: "中近 · 扫", minRange: 0, maxRange: 1, acc: 1, mult: 1.1, costSt: 1 },
      guardMove,
    ],
  },
  gun: {
    id: "gun",
    name: "棍",
    base: 5,
    moves: [
      { id: "ji", name: "击", hint: "中近 · 破甲", minRange: 0, maxRange: 1, acc: 2, mult: 1.0 },
      { id: "sao", name: "扫", hint: "中近 · 连", minRange: 0, maxRange: 1, acc: 1, mult: 1.15, costSt: 1 },
      guardMove,
    ],
  },
  quan: {
    id: "quan",
    name: "拳",
    base: 3,
    moves: [
      { id: "chuan", name: "冲拳", hint: "贴身", minRange: 0, maxRange: 0, acc: 3, mult: 1.0 },
      { id: "zhou", name: "肘击", hint: "贴身 · 重", minRange: 0, maxRange: 0, acc: 1, mult: 1.4, costSt: 1 },
      guardMove,
    ],
  },
};

export const ARMORS: Record<string, number> = { 布衣: 0, 轻甲: 2, 重甲: 4 };

export type EnemyDef = {
  name: string;
  hp: number;
  pin: number;
  armor: number;
  dmg: number;
  dmgRange: number;
  desc: string;
  /** 只有预先警告过的致命遭遇才允许死亡。 */
  deadly?: boolean;
  /** 归零后的失败出口：被俘或昏迷。 */
  failResult?: "captured" | "coma";
};

export const ENEMIES: Record<string, EnemyDef> = {
  wolf: {
    name: "饿狼",
    hp: 30,
    pin: 3,
    armor: 0,
    dmg: 4,
    dmgRange: 3,
    desc: "低着身子，等着一个破绽。",
  },
  guard: {
    name: "军府亲兵",
    hp: 24,
    pin: 3,
    armor: 2,
    dmg: 4,
    dmgRange: 2,
    desc: "披着皮甲，手里一杆长枪。他不想杀人，只想拦住你。",
  },
};

export type CombatOptions = {
  hp: number;
  maxHp: number;
  pin: number;
  weapon: WeaponId;
  armorName: string;
  st: number;
  qi: number;
  enemy: string;
  skills?: string[];
};

export type CombatResult = "win" | "escape" | "down" | "captured" | "coma" | "surrender";

/** 可序列化的战斗中状态；存档与读档靠它恢复。 */
export type CombatSnapshot = {
  playerHp: number;
  playerSt: number;
  playerQi: number;
  enemyHp: number;
  distance: number;
  round: number;
  guard: boolean;
  log: string[];
  nearDeath: boolean;
  usedNearDeath: boolean;
};

export type Fighter = {
  name: string;
  hp: number;
  maxHp: number;
  pin: number;
  armor: number;
  st: number;
  qi: number;
};

export class Combat {
  player: Fighter & { weapon: Weapon; skills: Skill[] };
  /** 是否已触发过濒死选择。 */
  nearDeath = false;
  usedNearDeath = false;
  readonly deadly: boolean;
  enemy: Fighter & { dmg: number; dmgRange: number; deadly?: boolean; failResult?: "captured" | "coma" };
  distance = 1;
  round = 1;
  guard = false;
  result: CombatResult | null = null;
  log: string[] = [];

  constructor(opts: CombatOptions) {
    const weapon = WEAPONS[opts.weapon] ?? WEAPONS.dao;
    this.player = {
      name: "你",
      hp: opts.hp,
      maxHp: opts.maxHp,
      pin: opts.pin,
      armor: ARMORS[opts.armorName] ?? 0,
      st: opts.st,
      qi: opts.qi,
      weapon,
      skills: (opts.skills ?? []).map(id => SKILLS[id]).filter((s): s is Skill => Boolean(s)),
    };
    const def = ENEMIES[opts.enemy] ?? ENEMIES.wolf;
    this.deadly = !!def.deadly;
    this.enemy = {
      name: def.name,
      hp: def.hp,
      maxHp: def.hp,
      pin: def.pin,
      armor: def.armor,
      st: 0,
      qi: 0,
      dmg: def.dmg,
      dmgRange: def.dmgRange,
      deadly: def.deadly,
      failResult: def.failResult,
    };
    this.log.push(`${def.name}拦在你面前。${def.desc}`);
  }

  moves(): Move[] {
    const extra: Move[] = [];
    if (this.distance < 2) {
      extra.push({
        id: "back",
        name: "后退",
        hint: "拉开距离",
        minRange: 0,
        maxRange: 1,
        acc: 0,
        mult: 0,
        fx: "step",
        step: 1,
      });
    }
    if (this.distance >= 1) {
      extra.push({
        id: "run",
        name: "转身就走",
        hint: this.distance >= 2 ? "远距 · 脱离" : "中距 · 可能被追上",
        minRange: 1,
        maxRange: 2,
        acc: 0,
        mult: 0,
        fx: "escape",
      });
    }
    return [...this.player.weapon.moves, ...extra];
  }

  rangeName(): string {
    return this.distance >= 2 ? "远距" : this.distance <= 0 ? "贴身" : "中距";
  }

  canUse(m: Move): boolean {
    return this.distance >= m.minRange && this.distance <= m.maxRange;
  }

  skills(): Skill[] {
    return this.player.skills;
  }

  act(id: string): void {
    if (this.result) { return; }
    if (id.startsWith("skill:")) {
      this.useSkill(id.slice(6));
      return;
    }
    const move = this.moves().find(m => m.id === id);
    if (!move) { return; }
    if (!this.canUse(move)) {
      this.log.push("距离不对，够不着。");
      return;
    }

    this.guard = false;

    if (move.fx === "escape") {
      if (this.distance >= 2) {
        this.escape();
        return;
      }
      const ok = this.roll(20) + this.player.pin >= 12 + this.enemy.pin;
      if (ok) {
        this.escape();
        return;
      }
      this.log.push("你刚一转身，它就从侧面扑上来。");
      this.enemyTurn();
      if (this.player.hp <= 0) {
        this.handleZero();
        return;
      }
      this.round++;
      return;
    }

    if (move.fx === "guard") {
      this.guard = true;
      this.log.push("你沉住气，等它先动。");
    } else if (move.fx === "step") {
      this.distance = Math.max(0, Math.min(2, this.distance + (move.step ?? 1)));
      this.log.push(`你退开几步，${this.rangeName()}。`);
    } else {
      const hit = this.roll(20) + this.player.pin + move.acc >= 12 + this.enemy.pin;
      if (hit) {
        const dmg = Math.max(
          1,
          Math.round(
            this.player.weapon.base * move.mult + this.player.pin / 2 - this.enemy.armor,
          ),
        );
        this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
        this.log.push(`你用「${move.name}」得手，造成 ${dmg} 点伤害。`);
      } else {
        this.log.push(`「${move.name}」落空。`);
      }
    }

    this.player.st = Math.max(0, this.player.st - (move.costSt ?? 0));
    this.player.qi = Math.max(0, this.player.qi - (move.costQi ?? 0));

    if (this.enemy.hp <= 0) {
      this.result = "win";
      this.log.push(`${this.enemy.name}倒了下去。`);
      return;
    }

    this.enemyTurn();

    if (this.player.hp <= 0) {
      this.handleZero();
      return;
    }

    this.round++;
  }

  /** 第一次归零给一次濒死选择；第二次直接按遭遇配置收场，不循环。 */
  private handleZero(): void {
    if (this.usedNearDeath) {
      this.result = this.enemy.deadly ? "coma" : this.enemy.failResult ?? "captured";
      this.player.hp = 0;
      this.log.push(this.result === "coma" ? "这次没有再醒来。" : "你被按在雪地里，动不了。");
      return;
    }
    this.usedNearDeath = true;
    this.nearDeath = true;
    this.player.hp = 0;
    this.log.push("眼前一黑。你还有一口气——撑住，还是放弃？");
  }

  /** 濒死选择：撑住掷一次，回到 1 点；放弃进入失败出口。 */
  attemptNearDeath(choice: "hold" | "giveup"): void {
    if (!this.nearDeath || this.result) {
      return;
    }
    this.nearDeath = false;
    if (choice === "giveup") {
      this.result = this.enemy.failResult ?? "captured";
      this.player.hp = 1;
      this.log.push("你放弃了抵抗，被拖进雪里。");
      return;
    }
    const ok = this.roll(20) + this.player.pin >= 12 + this.enemy.pin;
    if (ok) {
      this.player.hp = 1;
      this.log.push("你撑住了。血从嘴角流下来，但你还站着。");
      this.round++;
      return;
    }
    this.result = this.enemy.failResult === "captured" ? "captured" : "coma";
    this.player.hp = 0;
    this.log.push("你没撑住。");
  }

  private afterPlayerAction(): void {
    if (this.enemy.hp <= 0) {
      this.result = "win";
      this.log.push(`${this.enemy.name}倒了下去。`);
      return;
    }
    this.enemyTurn();
    if (this.player.hp <= 0) {
      this.handleZero();
      return;
    }
    this.round++;
  }

  private rangeOk(minRange: number, maxRange: number): boolean {
    return this.distance >= minRange && this.distance <= maxRange;
  }

  private useSkill(skillId: string): void {
    if (this.result) { return; }
    const skill = this.player.skills.find(s => s.id === skillId);
    if (!skill) { return; }
    if (!this.rangeOk(skill.minRange, skill.maxRange)) {
      this.log.push("距离不对，这一式使不出来。");
      return;
    }
    if (this.player.qi < skill.costQi) {
      this.log.push("内息不够。");
      return;
    }

    this.player.qi -= skill.costQi;
    this.guard = false;

    if (skill.effect === "dodge") {
      this.guard = true;
      this.distance = Math.min(2, this.distance + 1);
      this.log.push(`你使出「${skill.name}」：侧身让开，${this.rangeName()}。`);
    } else {
      const hits = skill.effect === "multi" ? (skill.hits ?? 2) : 1;
      for (let h = 0; h < hits; h++) {
        const hit = this.roll(20) + this.player.pin + (skill.acc ?? 2) >= 12 + this.enemy.pin;
        if (!hit) {
          this.log.push(`「${skill.name}」${hits > 1 ? `第 ${h + 1} 击` : ""}落空。`);
          continue;
        }
        const dmg = Math.max(
          1,
          Math.round(
            this.player.weapon.base * skill.power + this.player.pin / 2 - this.enemy.armor,
          ),
        );
        this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
        this.log.push(`「${skill.name}」命中，造成 ${dmg} 点伤害。`);
      }
    }

    this.afterPlayerAction();
  }

  snapshot(): CombatSnapshot {
    return {
      playerHp: this.player.hp,
      playerSt: this.player.st,
      playerQi: this.player.qi,
      enemyHp: this.enemy.hp,
      distance: this.distance,
      round: this.round,
      guard: this.guard,
      log: [...this.log],
      nearDeath: this.nearDeath,
      usedNearDeath: this.usedNearDeath,
    };
  }

  restore(s: CombatSnapshot): void {
    this.player.hp = s.playerHp;
    this.player.st = s.playerSt;
    this.player.qi = s.playerQi;
    this.enemy.hp = s.enemyHp;
    this.distance = s.distance;
    this.round = s.round;
    this.guard = s.guard;
    this.log = [...s.log];
    this.nearDeath = !!s.nearDeath;
    this.usedNearDeath = !!s.usedNearDeath;
    if (this.enemy.hp <= 0) { this.result = "win"; }
  }

  escape(): void {
    if (this.result) { return; }
    this.result = "escape";
    this.log.push("你退进黑地里，脱离了战斗。");
  }

  useItem(effect: { hp?: number; st?: number; qi?: number }, name: string): void {
    if (this.result) { return; }
    if (effect.hp) { this.player.hp = Math.min(this.player.maxHp, this.player.hp + effect.hp); }
    if (effect.st) { this.player.st = Math.min(10, this.player.st + effect.st); }
    if (effect.qi) { this.player.qi = Math.min(10, this.player.qi + effect.qi); }
    this.log.push(`你用了${name}。`);
    this.afterPlayerAction();
  }

  private enemyTurn(): void {
    if (this.result || this.nearDeath) {
      return;
    }
    if (this.distance >= 2) {
      if (this.roll(100) <= 40) {
        this.distance = 1;
        this.log.push(`${this.enemy.name}逼近了一步，中距。`);
      } else {
        this.log.push(`${this.enemy.name}伏在远处，没有动。`);
      }
      return;
    }

    const hit = this.roll(20) + this.enemy.pin >= 12 + this.player.pin;
    if (!hit) {
      this.log.push(`${this.enemy.name}扑空，雪沫溅起来。`);
      return;
    }

    const raw = this.enemy.dmg + this.roll(this.enemy.dmgRange + 1) - 1;
    const dmg = Math.max(1, raw - this.player.armor - (this.guard ? 2 : 0));
    this.player.hp = Math.max(0, this.player.hp - dmg);
    this.log.push(`${this.enemy.name}扑上来，你受到 ${dmg} 点伤害。`);
  }

  private roll(n: number): number {
    return randomInt(n);
  }
}
