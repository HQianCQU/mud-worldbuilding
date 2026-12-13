import { now } from "./clock";
import { game, inkChanged } from "./state.svelte";
import { getPending, restorePending, syncTimeToInk } from "./story";
import { getDay, setDay } from "./time";

const SAVE_KEY = "duantianlu.save.v1";

export function hasSave(): boolean {
  return !!localStorage.getItem(SAVE_KEY);
}

export function writeSave(): void {
  const { story, ended, skills, inventory, money, equipped } = game;
  const pending = getPending();
  const worldDay = getDay();
  localStorage.setItem(
    SAVE_KEY,
    JSON.stringify({
      v: 1,
      ink: story.state.ToJson(),
      ended,
      skills,
      inventory,
      money,
      equipped,
      pending,
      worldDay,
      at: now(),
    }),
  );
}

/** 存档原文；没有存档时为 null。 */
export function readSave(): string | null {
  return localStorage.getItem(SAVE_KEY);
}

/** 把解析好的存档装进刚编译好的剧本和本局状态。 */
export function applySave(data: any): void {
  game.story.state.LoadJson(data.ink);
  inkChanged();
  game.ended = !!data.ended;
  game.skills = Array.isArray(data.skills) ? data.skills : [];
  game.inventory = Array.isArray(data.inventory) ? data.inventory : [];
  game.money = data.money ?? { qian: 0, bo: 0, renqing: 0 };
  game.equipped = data.equipped ?? { weapon: "dao", armor: "布衣" };
  restorePending(data.pending ?? null);
  const fallbackDay = Number(game.story.variablesState["day"]) || 0;
  setDay(Number(data.worldDay ?? fallbackDay) || 0);
  syncTimeToInk();
}
