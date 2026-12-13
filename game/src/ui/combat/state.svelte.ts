import { Combat, type CombatSnapshot, WEAPONS } from "../../combat";
import { ITEMS } from "../../data/items";
import { die } from "../../death";
import { removeItem } from "../../inventory";
import { unlockAchievement } from "../../meta";
import { game, num, setInkVar } from "../../state.svelte";
import { jumpTo, resolvePending, setPendingPayload } from "../../story";
import { showCombatPanel } from "../choices/state.svelte";
import { pct } from "../dom";
import { pushCombatLog, pushParagraph, scrollToEntry } from "../log/state.svelte";
import { toast } from "../page.svelte";
import { announceDelta, renderStatus } from "../status/state.svelte";

// 战斗界面：敌人血条、招式/技/物三页按钮、战斗日志。数值计算在 ../../combat.ts。

export type CombatMenu = "moves" | "skills" | "items";
export type CombatTab = { key: CombatMenu; label: string; on: boolean };
export type CombatAction = { label: string; hint: string; disabled: boolean; kind?: "skill" | "item"; run: () => void };

/** 敌人血条。初值与页面最初的静态内容一致。 */
export const hud = $state({ on: false, name: "狼", bar: "", dist: "中距" });

/**
 * 选项区里的战斗面板。战斗引擎本身不是响应式的，
 * 所以每次出手后按引擎的状态重新算一遍页签和按钮。
 */
export const panel = $state({ tabs: [] as CombatTab[], actions: [] as CombatAction[] });

let combat: Combat | null = null;
let menu: CombatMenu = "moves";
/** 战斗日志已经写到行记里的条数。 */
let logCursor = 0;
/** 战斗结束后回到剧本的哪个节点。 */
let resume = "";
/** 这场战斗对应的待处理交互 id；过期回调靠它失效。 */
let pendingId = "";
/** 上次出手时间，防止快速双击误吃两个回合。 */
let lastActionAt = 0;
const ACTION_GAP_MS = 300;

/** 新开一局或读档时清掉打到一半的战斗。 */
export function resetCombat(): void {
  combat = null;
  logCursor = 0;
  resume = "";
  pendingId = "";
  lastActionAt = 0;
  hud.on = false;
}

/** 显示（给名字）或收起（null）敌人血条。 */
export function combatHud(enemyName: string | null): void {
  if (enemyName === null) {
    hud.on = false;
    return;
  }
  hud.name = enemyName;
  hud.on = true;
}

function updateCombatHud(c: Combat): void {
  hud.name = c.enemy.name;
  hud.bar = pct(c.enemy.hp, c.enemy.maxHp);
  hud.dist = `${c.rangeName()} · 第 ${c.round} 合`;
  hud.on = true;
}

function syncCombatToInk(c: Combat): void {
  setInkVar("hp", c.player.hp);
  setInkVar("st", c.player.st);
  setInkVar("qi", c.player.qi);
}

function usableItems() {
  return game.inventory.filter(i => ITEMS[i.id]?.effect);
}

/** 切换招式/技/物页签。 */
export function selectMenu(key: CombatMenu): void {
  menu = key;
  refreshPanel();
}

function refreshPanel(): void {
  const c = combat;
  if (!c) { return; }
  showCombatPanel();
  if (c.nearDeath) {
    panel.tabs = [];
    panel.actions = [
      { label: "撑住", hint: "再掷一次，成了回到 1 点气血", disabled: false, run: () => doNearDeath("hold") },
      { label: "放弃", hint: "按失败出口收场，可能被俘或昏迷", disabled: false, run: () => doNearDeath("giveup") },
    ];
    return;
  }
  const tab = (key: CombatMenu, label: string, count = 0): CombatTab => ({
    key,
    label: count > 0 ? `${label} ${count}` : label,
    on: menu === key,
  });
  panel.tabs = [
    tab("moves", "招式"),
    tab("skills", "技", c.skills().length),
    tab("items", "物", usableItems().length),
  ];
  panel.actions = actionsFor(c);
}

function actionsFor(c: Combat): CombatAction[] {
  const none = () => {};

  if (menu === "moves") {
    return c.moves().map(m => {
      const disabled = !c.canUse(m);
      return { label: m.name, hint: m.hint + (disabled ? " · 距离不符" : ""), disabled, run: () => doMove(m.id) };
    });
  }

  if (menu === "skills") {
    const list = c.skills();
    if (!list.length) {
      return [{ label: "还没有技能", hint: "打赢或学会之后会出现在这里", disabled: true, run: none }];
    }
    return list.map(sk => {
      const okRange = c.distance >= sk.minRange && c.distance <= sk.maxRange;
      const okQi = c.player.qi >= sk.costQi;
      return {
        label: `技 · ${sk.name}`,
        hint: `${sk.desc} · 内息 ${sk.costQi}${okRange ? "" : " · 距离不符"}${okQi ? "" : " · 内息不足"}`,
        disabled: !okRange || !okQi,
        kind: "skill" as const,
        run: () => doMove("skill:" + sk.id),
      };
    });
  }

  const items = usableItems();
  if (!items.length) { return [{ label: "没有可用的物品", hint: "行囊里没有能用的东西", disabled: true, run: none }]; }
  return items.map(inv => {
    const def = ITEMS[inv.id];
    return {
      label: `物 · ${def.name} ×${inv.count}`,
      hint: def.desc,
      disabled: false,
      kind: "item" as const,
      run: () => doItem(inv.id),
    };
  });
}

export function startCombat(
  pendingIdArg: string,
  enemy: string,
  resumeAt: string,
  snapshot?: CombatSnapshot,
): void {
  const hp = num("hp");
  const maxhp = num("maxhp") || 42;
  const pin = num("pin") || 2;
  const { weapon, armor } = game.equipped;
  const st = num("st");
  const qi = num("qi");
  menu = "moves";
  pendingId = pendingIdArg;
  lastActionAt = 0;
  resume = resumeAt;
  const c = new Combat({ hp, maxHp: maxhp, pin, weapon, armorName: armor, st, qi, enemy, skills: game.skills });
  if (snapshot) {
    c.restore(snapshot);
    syncCombatToInk(c);
  }
  combat = c;
  setPendingPayload({ combat: c.snapshot() });
  const w = WEAPONS[weapon] ?? WEAPONS.dao;
  pushParagraph(`〔兵器：${w.name} · 护具：${armor} · 品级：${pin} 品〕`);
  let firstLog: number | null = null;
  for (const line of c.log) {
    const node = pushCombatLog(line);
    if (firstLog === null) { firstLog = node; }
  }
  logCursor = c.log.length;
  updateCombatHud(c);
  refreshPanel();
  if (firstLog !== null) { scrollToEntry(firstLog, "auto"); }
}

function doMove(id: string): void {
  const c = combat;
  if (!c || c.result) { return; }
  const now = performance.now();
  if (now - lastActionAt < ACTION_GAP_MS) { return; }
  lastActionAt = now;
  c.act(id);
  afterAction(c);
}

function doItem(id: string): void {
  const c = combat;
  const def = ITEMS[id];
  const inv = game.inventory.find(i => i.id === id);
  if (!c || !def || !def.effect || !inv) { return; }
  const now = performance.now();
  if (now - lastActionAt < ACTION_GAP_MS) { return; }
  lastActionAt = now;
  c.useItem(def.effect, def.name);
  removeItem(id);
  afterAction(c);
}

/** 濒死选择：结算后要么回到 1 点继续，要么进入失败出口。 */
function doNearDeath(choice: "hold" | "giveup"): void {
  const c = combat;
  if (!c || !c.nearDeath) { return; }
  const now = performance.now();
  if (now - lastActionAt < ACTION_GAP_MS) { return; }
  lastActionAt = now;
  c.attemptNearDeath(choice);
  afterAction(c);
}

/** 出手或用物之后：把新日志写进行记，同步数值，分出胜负就结束。 */
function afterAction(c: Combat): void {
  let firstNew: number | null = null;
  for (let i = logCursor; i < c.log.length; i++) {
    const node = pushCombatLog(c.log[i]);
    if (firstNew === null) { firstNew = node; }
  }
  logCursor = c.log.length;
  syncCombatToInk(c);
  setPendingPayload({ combat: c.snapshot() });
  renderStatus();
  announceDelta();
  updateCombatHud(c);
  if (c.result) {
    finishCombat();
    if (firstNew !== null) { scrollToEntry(firstNew, "smooth"); }
    return;
  }
  refreshPanel();
  if (firstNew !== null) { scrollToEntry(firstNew, "smooth"); }
}

function achieve(id: string): void {
  const def = unlockAchievement(id);
  if (def) { toast(`成就：${def.name}`); }
}

function finishCombat(): void {
  const c = combat;
  if (!c) { return; }
  syncCombatToInk(c);
  const result = c.result ?? "escape";
  const deadly = c.deadly;
  setInkVar("combat_result", result);
  combat = null;
  hud.on = false;
  // 先取走待处理交互：双击、旧回调或重复结算时这里拿到 null，直接退出。
  const p = resolvePending(pendingId);
  pendingId = "";
  resume = "";
  if (!p) { return; }
  // 只有预先警告过的致命遭遇才进死亡结算；普通失败走预写后续。
  if (deadly && result === "coma") {
    die();
    return;
  }
  if (result === "win") {
    achieve("ach_wolf_win");
    if (!game.skills.includes("langbu")) {
      game.skills.push("langbu");
      pushParagraph("你从这场搏斗里学会了一式：狼步。");
      achieve("ach_learn_skill");
    }
  }
  jumpTo(p.resume || "wolf_after");
}
