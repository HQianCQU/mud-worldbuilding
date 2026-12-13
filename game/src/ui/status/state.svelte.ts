import { num } from "../../state.svelte";
import { byId, pct, pulse } from "../dom";
import { pushDelta } from "../log/state.svelte";

// 底部状态条：血、息、力三条和天数

type Stats = { hp: number; qi: number; st: number };

/**
 * 状态条显示的值。只在 renderStatus() 时按剧本数值更新
 * （剧情停在选项上、出手之后、册里用药或赶路之后），不是随 ink 变量实时变。
 */
export const status = $state({ hp: "", qi: "", st: "", day: "第 1 日" });

/** 上一次提示时的数值，用来算〔气血 -3〕这样的变化。 */
let lastStats: Stats = { hp: 42, qi: 3, st: 6 };

function currentStats(): Stats {
  return { hp: num("hp"), qi: num("qi"), st: num("st") };
}

/** 以当前数值为起点重新计算变化（开局、读档时）。 */
export function resetStatsBaseline(): void {
  lastStats = currentStats();
}

/** 天数取剧本里的 day；序章时为 0，也显示成第 1 日。 */
export function dayLabel(): string {
  const day = num("day");
  return day <= 1 ? "第 1 日" : `第 ${day} 日`;
}

export function renderStatus(): void {
  status.hp = pct(num("hp"), num("maxhp") || 42);
  status.qi = pct(num("qi"), num("maxqi") || 10);
  status.st = pct(num("st"), num("maxst") || 10);
  status.day = dayLabel();
}

/** 有数值变化就在行记里写一行，并让对应状态条闪一下。 */
export function announceDelta(): void {
  const cur = currentStats();
  const diffs: [string, number, string][] = [
    ["气血", cur.hp - lastStats.hp, "barHp"],
    ["内息", cur.qi - lastStats.qi, "barQi"],
    ["体力", cur.st - lastStats.st, "barSt"],
  ];
  const parts: string[] = [];
  let bad = false;
  for (const [name, d, barId] of diffs) {
    if (d === 0) { continue; }
    parts.push(`${name} ${d > 0 ? "+" : ""}${d}`);
    if (d < 0) { bad = true; }
    // 闪一下只是一次性动画，直接给条加个 class；组件不管这几根条的 class
    pulse(byId(barId));
  }
  if (parts.length) { pushDelta(parts.join(" · "), bad); }
  lastStats = cur;
}
