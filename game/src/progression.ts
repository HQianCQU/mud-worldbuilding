import { SKILL_REQUIREMENTS, SKILLS } from "./data/skills";

/** 本局的学艺记录：已学会的技能与上次修习日。 */
export type LearnState = {
  known: string[];
  learnedAt: Record<string, number>;
};

export function canLearn(
  id: string,
  state: LearnState,
  day: number,
): { ok: boolean; reason?: string } {
  if (!SKILLS[id]) {
    return { ok: false, reason: "没有这门功夫" };
  }
  const req = SKILL_REQUIREMENTS[id];
  const last = state.learnedAt[id];
  if (last !== undefined && req?.cooldownDays !== undefined) {
    const left = req.cooldownDays - (day - last);
    if (left > 0) {
      return { ok: false, reason: `旧伤未愈，还要 ${left} 日` };
    }
  }
  if (state.known.includes(id)) {
    return { ok: false, reason: "已经会了" };
  }
  if (req?.requires) {
    const missing = req.requires.filter(r => !state.known.includes(r));
    if (missing.length) {
      return { ok: false, reason: `还欠前置：${missing.map(m => SKILLS[m]?.name ?? m).join("、")}` };
    }
  }
  return { ok: true };
}

/** 学成后写入记录；重复调用不会复制技能。 */
export function learn(id: string, state: LearnState, day: number): { ok: boolean; reason?: string } {
  const check = canLearn(id, state, day);
  if (!check.ok) {
    return check;
  }
  state.known.push(id);
  state.learnedAt[id] = day;
  return { ok: true };
}

/** 突破尝试：失败也会记下旧伤冷却，重复进界面不会重置。 */
export function attemptLearn(
  id: string,
  state: LearnState,
  day: number,
  success: boolean,
): { ok: boolean; reason?: string } {
  const check = canLearn(id, state, day);
  if (!check.ok) {
    return check;
  }
  if (success) {
    return learn(id, state, day);
  }
  state.learnedAt[id] = day;
  return { ok: false, reason: "突破失败，旧伤需要三日" };
}
