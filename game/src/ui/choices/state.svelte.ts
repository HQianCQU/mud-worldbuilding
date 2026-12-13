import { ACHIEVEMENTS, ENDINGS } from "../../data/achievements";
import { recordEnding } from "../../meta";
import { game, inkVar, num } from "../../state.svelte";
import { choose } from "../../story";
import { pushChosen, scrollToEntry } from "../log/state.svelte";
import { toast } from "../page.svelte";

// 正文下方的选项区：剧情选项、战斗面板、章末结算卡，同一时间只出一种

export type StoryChoice = { text: string; ways: string };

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
  end: null as EndCard | null,
});

/** 开新局、读档、回封面时清空选项区。 */
export function clearChoices(): void {
  bar.mode = "choices";
  bar.choices = [];
  bar.key++;
  bar.locked = false;
  bar.end = null;
}

/** 剧本停在选项上：列出选项；章节已结束则换成结算卡。 */
export function showChoices(): void {
  if (game.ended) {
    showEnd();
    return;
  }
  const choices: any[] = game.story.currentChoices ?? [];
  bar.mode = "choices";
  bar.choices = choices.map(c => ({
    text: c.text,
    ways: ((c.tags ?? []) as string[])
      .filter(t => t.startsWith("way:"))
      .map(t => t.slice(4))
      .join(" · "),
  }));
  bar.key++;
  bar.locked = false;
}

/** 战斗开始：选项区让给战斗面板。 */
export function showCombatPanel(): void {
  bar.mode = "combat";
}

/** 点第 i 个选项：先写选择回声，再推进剧情，最后滚到回声处。 */
export function pickChoice(i: number, text: string): void {
  if (bar.locked) { return; }
  bar.locked = true;
  const echo = pushChosen(text);
  scrollToEntry(echo, "auto");
  choose(i);
  scrollToEntry(echo, "smooth");
}

function showEnd(): void {
  const route = String(inkVar("route") ?? "");
  const echoIron = Boolean(inkVar("echo_iron"));
  const { meta, unlockedNow, newAchievement } = recordEnding(route, echoIron);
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
