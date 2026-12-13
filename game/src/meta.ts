import { type AchievementDef, ACHIEVEMENTS } from "./data/achievements";

/** 跨周目记录：解锁的问题、达成的结局与成就、纪年。存在 localStorage，重开不丢。 */
export type Meta = { unlockedQuestions: string[]; endings: string[]; achievements: string[]; chronicle: string[] };

const META_KEY = "duantianlu.meta.v1";

const ENDING_BY_ROUTE: Record<string, string> = {
  "守烽": "end_shoufeng",
  "流民": "end_liumin",
  "南下": "end_nanxia",
};

export function loadMeta(): Meta {
  try {
    const raw = JSON.parse(localStorage.getItem(META_KEY) ?? "{}");
    return {
      unlockedQuestions: Array.isArray(raw.unlockedQuestions) ? raw.unlockedQuestions : [],
      endings: Array.isArray(raw.endings) ? raw.endings : [],
      achievements: Array.isArray(raw.achievements) ? raw.achievements : [],
      chronicle: Array.isArray(raw.chronicle) ? raw.chronicle : [],
    };
  } catch {
    return { unlockedQuestions: [], endings: [], achievements: [], chronicle: [] };
  }
}

export function saveMeta(meta: Meta): void {
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

/** 记一个成就。第一次达成时返回它的定义，已经有了返回 null。 */
export function unlockAchievement(id: string): AchievementDef | null {
  const meta = loadMeta();
  if (meta.achievements.includes(id)) { return null; }
  meta.achievements.push(id);
  saveMeta(meta);
  return ACHIEVEMENTS.find(a => a.id === id) ?? null;
}

/** 章末结算：记下结局、相关成就，并解锁一个新的开局问题。 */
export function recordEnding(
  route: string,
  echoIron: boolean,
): { meta: Meta; unlockedNow: boolean; newAchievement: boolean } {
  const endingId = ENDING_BY_ROUTE[route];
  const meta = loadMeta();
  let unlockedNow = false;
  let newAchievement = false;
  if (endingId && !meta.endings.includes(endingId)) {
    meta.endings.push(endingId);
    newAchievement = true;
  }
  if (echoIron && !meta.achievements.includes("ach_echo_iron")) {
    meta.achievements.push("ach_echo_iron");
    newAchievement = true;
  }
  if (endingId && !meta.unlockedQuestions.includes(endingId)) {
    meta.unlockedQuestions.push(endingId);
    unlockedNow = true;
    if (!meta.achievements.includes("ach_unlock_q")) {
      meta.achievements.push("ach_unlock_q");
      newAchievement = true;
    }
  }
  saveMeta(meta);
  return { meta, unlockedNow, newAchievement };
}

export function recordChronicle(route: string, day: number): void {
  const line = `528 年九月，河北兵散。此卷历时 ${day} 日，往${route || "南"}去。`;
  const meta = loadMeta();
  if (meta.chronicle[meta.chronicle.length - 1] === line) { return; }
  meta.chronicle.push(line);
  saveMeta(meta);
}
