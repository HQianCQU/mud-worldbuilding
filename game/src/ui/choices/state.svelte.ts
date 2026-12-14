import { preview } from "../../choices-filter";
import { buildChoiceViews, type ChoiceView } from "../../choices-filter";
import { ACHIEVEMENTS, ENDINGS } from "../../data/achievements";
import { uses } from "../../data/dispatches";
import { archive } from "../../guidance";
import { resolveUse } from "../../journal";
import { recordEnding, unlockAchievement } from "../../meta";
import { game, inkVar, num } from "../../state.svelte";
import { choose } from "../../story";
import { hint, persist, profile, syncRewards } from "../book/state.svelte";
import { pushChosen, pushParagraph, scrollToEntry } from "../log/state.svelte";
import { toast } from "../page.svelte";

// 正文下方的选项区：剧情选项、战斗面板、章末结算卡，同一时间只出一种

export type StoryChoice = ChoiceView & { reason?: string };

export type EndCard = {
  route: string;
  echoIron: boolean;
  unlockedNow: boolean;
  attrs: [string, number][];
  endings: string;
  achievements: string;
};

export const bar = $state({
  mode: "choices" as "choices" | "combat" | "end",
  choices: [] as StoryChoice[],
  /** 每次换一批选项加一，按钮整批重建，和原先每次重画一致（焦点不会留在旧按钮上）。 */
  key: 0,
  /** 点了一项、剧情还没推进完时，所有选项先变灰。 */
  locked: false,
  /** 刚点中的选项 id，用来短暂显示金边。 */
  pressed: null as string | null,
  /** 收起选项区，方便翻看前面的正文。出现新一批选项时自动展开。 */
  collapsed: false,
  end: null as EndCard | null,
});

/** 开新局、读档、回封面时清空选项区。 */
export function clearChoices(): void {
  bar.mode = "choices";
  bar.collapsed = false;
  bar.choices = [];
  bar.key++;
  bar.locked = false;
  bar.pressed = null;
  bar.end = null;
}

/** 剧本停在选项上：列出选项；章节已结束则换成结算卡。 */
const ATTR_KEYS = ["huiyin", "caiji", "danqi", "shigu", "xin", "yi", "zhinan"] as const;
const FLAG_KEYS = [
  "echo_iron",
  "echo_old",
  "helped_ah",
  "robbed",
  "guard_result",
  "town_wall",
  "town_rumor",
  "town_ah",
  "grain_done",
  "seen_notice",
] as const;

/** 条件表达式能读到的本局事实：七属性 + 常用回声标记。 */
function currentFacts(): Record<string, number | boolean> {
  const facts: Record<string, number | boolean> = {};
  for (const key of ATTR_KEYS) {
    facts[key] = num(key);
  }
  for (const key of FLAG_KEYS) {
    const value = inkVar(key);
    facts[key] = typeof value === "boolean" ? value : Boolean(value);
  }
  for (const key of game.journal.knowledge) { facts["knows_" + key] = true; }
  return facts;
}

export function available() {
  const choices = game.story.currentChoices ?? [];
  return buildChoiceViews(choices, currentFacts()).map(c =>
    preview(c, game.journal, game.money.qian, id => game.inventory.some(x => x.id === id && x.count > 0))
  );
}
export function showChoices(): void {
  if (game.ended) {
    showEnd();
    return;
  }

  bar.mode = "choices";
  bar.choices = available();
  bar.key++;
  bar.locked = false;
  bar.pressed = null;
}

/** 战斗开始：选项区让给战斗面板。 */
export function showCombatPanel(): void {
  bar.mode = "combat";
  bar.collapsed = false;
  hint("combat", "留意体力，气血耗尽就会倒下。", () => bar.mode === "combat");
}

/** 收起/展开选项区，方便翻看前面的正文。 */
export function toggleChoicesCollapsed(): void {
  bar.collapsed = !bar.collapsed;
}

/** 点选一个选项：按稳定 id 回查 ink 原下标；隐藏项不在视图里，无法被选中。 */
export function pickChoice(id: string, text: string): void {
  if (bar.locked) { return; }
  if (bar.mode !== "choices") { return; }
  const picked = available().find(c => c.id === id);
  if (!picked || picked.reason || picked.text !== text) {
    showChoices();
    return;
  }
  const rule = uses.find(u => u.id === id);
  if (
    rule
    && !resolveUse(
      game.journal,
      game.inventory,
      rule,
      id === "give" ? "驿吏" : "脚夫",
      game.story.state.currentPathString ?? id,
    )
  ) {
    toast("此刻无法出示");
    return;
  }
  bar.locked = true;
  bar.pressed = picked.id;
  if (picked.echo) {
    pushParagraph(picked.echo);
  }
  const echo = pushChosen(text);
  scrollToEntry(echo, "auto");
  // 让点中的选项亮一下金边，再推进剧情；否则快速点击看不到反馈。
  setTimeout(() => {
    bar.pressed = null;
    choose(picked.index);
    scrollToEntry(echo, "smooth");
  }, 220);
}

function showEnd(): void {
  const route = String(inkVar("route") ?? "");
  const echoIron = Boolean(inkVar("echo_iron"));
  if (inkVar("echo_old")) { unlockAchievement("ach_echo_old"); }
  const { meta, unlockedNow, newAchievement } = recordEnding(route, echoIron);
  archive(profile, game.journal, game.runId, route);
  persist();
  syncRewards();
  bar.end = {
    route,
    echoIron,
    unlockedNow,
    attrs: [["恻隐", num("huiyin")], ["胆气", num("danqi")], ["疑", num("yi")], ["执念", num("zhinan")]],
    endings: `${meta.endings.length} / ${ENDINGS.length}`,
    achievements: `${meta.achievements.length} / ${ACHIEVEMENTS.length}`,
  };
  bar.mode = "end";
  if (newAchievement) { toast("成就已记录"); }
}
