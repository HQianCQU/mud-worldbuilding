import { createSubscriber } from "svelte/reactivity";
import type { WeaponId } from "./combat";
import { newJournal } from "./journal";

export type InvItem = { id: string; count: number };
export type Money = { qian: number; bo: number; renqing: number };
export type Equipped = { weapon: WeaponId; armor: string; trinket: string; charm: string };

/**
 * 本局状态。剧情里的属性、气血、天数（day）、所在城池（place）等存在 ink 变量里
 * （用 num / inkVar 读），ink 管不到的东西放在这里。
 *
 * game 是 Svelte 的响应式状态：组件读到的字段一改，组件就会自动重画。
 * story 是 inkjs 的对象，不会被深度代理；它内部变量的变动靠 inkChanged() 通知。
 */
export type RunMode = "normal" | "ironman";

export const game = $state({
  journal: newJournal(),
  story: null as any,
  ended: false,
  dead: false,
  mode: "normal" as RunMode,
  runId: "",
  scene: "",
  seq: 0,
  originId: "",
  questionIds: [] as string[],
  chapterQuestionIds: [] as string[],
  settledEvents: [] as string[],
  /** 最近几段正文，读档时恢复上下文。 */
  recent: [] as string[],
  skills: [] as string[],
  inventory: [] as InvItem[],
  money: { qian: 0, bo: 0, renqing: 0 } as Money,
  equipped: { weapon: "dao", armor: "布衣", trinket: "", charm: "" } as Equipped,
});

/** 新开一局时清空技能、行囊、钱和装备。 */
export function resetRun(): void {
  game.journal = newJournal();
  game.dead = false;
  game.scene = "";
  game.seq = 0;
  game.originId = "";
  game.questionIds = [];
  game.chapterQuestionIds = [];
  game.settledEvents = [];
  game.recent = [];
  game.skills = [];
  game.inventory = [];
  game.money = { qian: 0, bo: 0, renqing: 0 };
  game.equipped = { weapon: "dao", armor: "布衣", trinket: "", charm: "" };
}

// ink 变量不归 Svelte 管。用 createSubscriber 把它接进来：
// 组件里通过 inkVar 读取时订阅，inkChanged() 时通知这些组件重画。
let notifyInk = () => {};
const subscribeInk = createSubscriber(update => {
  notifyInk = update;
  return () => {
    notifyInk = () => {};
  };
});

/** 剧本推进、读档或从外面改了 ink 变量之后调用。 */
export function inkChanged(): void {
  notifyInk();
}

/** 读一个 ink 变量；没有剧本时为 undefined。 */
export function inkVar(key: string): unknown {
  subscribeInk();
  return game.story?.variablesState?.[key];
}

/** 读一个 ink 数值变量；没有剧本或不是数字时为 0。 */
export function num(key: string): number {
  const v = inkVar(key);
  return typeof v === "number" ? v : 0;
}

export function setInkVar(key: string, value: unknown): void {
  game.story.variablesState[key] = value;
  inkChanged();
}
