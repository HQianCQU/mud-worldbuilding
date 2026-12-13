import { applySave, readSave, writeSave } from "../save";
import { game } from "../state.svelte";
import { compileStory, next } from "../story";
import { clearChoices } from "./choices/state.svelte";
import { combatHud, resetCombat } from "./combat/state.svelte";
import { clearLog, pushParagraph } from "./log/state.svelte";
import { hideCover, showCover } from "./opening/state.svelte";
import { toast } from "./page.svelte";
import { resetStatsBaseline } from "./status/state.svelte";

// 一局的开始与结束：重新编译剧本、存档读档、回封面

/** 编译新剧本，清掉战斗、行记和选项。开新局和读档前都要走一遍。 */
export function freshStory(): void {
  compileStory();
  resetCombat();
  clearLog();
  clearChoices();
  resetStatsBaseline();
}

export function saveGame(): void {
  if (!game.story) { return; }
  writeSave();
  toast("已存档");
}

export function loadGame(): void {
  const raw = readSave();
  if (!raw) {
    toast("没有存档");
    return;
  }
  try {
    const data = JSON.parse(raw);
    hideCover();
    freshStory();
    applySave(data);
    resetStatsBaseline();
    clearLog();
    pushParagraph("（读取存档）");
    next();
    toast("已读档");
  } catch (e) {
    toast("读档失败");
    console.error(e);
  }
}

export function backToCover(): void {
  game.story = null;
  clearLog();
  clearChoices();
  combatHud(null);
  showCover();
}
