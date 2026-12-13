import { Compiler } from "inkjs/full";
import inkSource from "../content/story.ink?raw";
import { addItem, syncInventoryToInk } from "./inventory";
import { recordChronicle } from "./meta";
import { game, inkChanged, inkVar } from "./state.svelte";

/**
 * ink 驱动：编译剧本、往下推进、处理标签。这里不碰页面，
 * 需要界面出场的地方都通过 StoryView 交出去（由 main.ts 接上）。
 */
export interface StoryView {
  paragraph(text: string): void;
  scene(name: string): void;
  /** 显示（给名字）或收起（null）敌人血条。 */
  combatHud(enemyName: string | null): void;
  startCombat(enemy: string, resume: string): void;
  openTrade(): void;
  chapterQuestion(chapterId: string, resume: string): void;
  /** 剧本停在选项上，刷新选项与状态。 */
  idle(): void;
}

let view: StoryView;

export function bindView(v: StoryView): void {
  view = v;
}

// 剧本停下来、等界面接手的标记
let awaitingCombat = false;
let pendingEnemy = "wolf";
let combatResume = "";
let awaitingTrade = false;
let awaitingChapterQ = "";

/** 重新编译剧本，开始新的一局。读档也先走这里。 */
export function compileStory(): void {
  game.story = new Compiler(inkSource).Compile();
  game.ended = false;
  awaitingCombat = false;
  awaitingTrade = false;
  awaitingChapterQ = "";
  combatResume = "";
}

function handleTags(tags: string[]): void {
  for (const raw of tags) {
    const s = raw.trim();
    const i = s.indexOf(":");
    const key = i < 0 ? s : s.slice(0, i);
    const val = i < 0 ? "" : s.slice(i + 1).trim();
    switch (key) {
      case "scene":
        view.scene(val);
        break;
      case "chapter_end":
        game.ended = true;
        recordChronicle(String(inkVar("route") ?? ""), Number(inkVar("day")) || 0);
        break;
      case "combat":
        pendingEnemy = val || "wolf";
        view.combatHud(val || "敌");
        break;
      case "combat_end":
        view.combatHud(null);
        break;
      case "await_combat":
        awaitingCombat = true;
        combatResume = val || "wolf_after";
        break;
      case "await_trade":
        awaitingTrade = true;
        break;
      case "await_chapter_question":
        awaitingChapterQ = val;
        break;
      case "item": {
        const [id, cnt] = val.split(",");
        if (id) { addItem(id, Number(cnt ?? 1) || 1); }
        break;
      }
      case "money":
        game.money.qian += Number(val) || 0;
        break;
    }
  }
}

/** 一直读到下一个需要玩家做决定的地方。 */
export function next(): void {
  const story = game.story;
  syncInventoryToInk();
  while (story.canContinue) {
    const text: string = story.Continue();
    handleTags(story.currentTags ?? []);
    syncInventoryToInk();
    const t = text.trim();
    if (t) { view.paragraph(t); }
    if (awaitingCombat || awaitingChapterQ || game.ended) { break; }
  }
  inkChanged();
  if (awaitingCombat) {
    awaitingCombat = false;
    view.startCombat(pendingEnemy, combatResume);
    return;
  }
  if (awaitingTrade) {
    awaitingTrade = false;
    view.openTrade();
    return;
  }
  if (awaitingChapterQ) {
    const [chapterId, resume] = awaitingChapterQ.split("-");
    awaitingChapterQ = "";
    view.chapterQuestion(chapterId, resume || "ch1_city");
    return;
  }
  view.idle();
}

/** 选第 i 个选项并往下读。 */
export function choose(i: number): void {
  game.story.ChooseChoiceIndex(i);
  next();
}

/** 跳到剧本里某个节点并往下读（战斗、交易、章首一问结束后回到剧情）。 */
export function jumpTo(path: string): void {
  game.story.ChoosePathString(path);
  next();
}
