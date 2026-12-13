import { flushSync } from "svelte";
import { GLOSSARY } from "../../data/glossary";
import { encounter } from "../../guidance";
import { game } from "../../state.svelte";
import { scrollToElement } from "../dom";

// 行记：正文区一段段往下加的文字。每条记录渲染成 #story 下的一个段落。

/** 段落里的一截：普通文字，或可点开解释的金色名词。 */
export type Part = { text: string; term?: true };
export type Entry = { id: number; cls: string; parts: Part[] };

export const log = $state({ entries: [] as Entry[] });

let nextId = 0;
/** 已经落到页面上的段落，按记录编号找，滚动时用。 */
const elements = new Map<number, HTMLElement>();

const TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);

/** 把文本里的名词切出来，标成金色词。 */
function withTerms(text: string): Part[] {
  const parts: Part[] = [];
  let i = 0;
  while (i < text.length) {
    let next = -1;
    let matched = "";
    for (const term of TERMS) {
      const idx = text.indexOf(term, i);
      if (idx >= 0 && (next < 0 || idx < next)) {
        next = idx;
        matched = term;
      }
    }
    if (next < 0) {
      parts.push({ text: text.slice(i) });
      break;
    }
    if (next > i) { parts.push({ text: text.slice(i, next) }); }
    encounter(game.journal, matched);
    parts.push({ text: matched, term: true });
    i = next + matched.length;
  }
  return parts;
}

function push(cls: string, parts: Part[]): number {
  const id = nextId++;
  log.entries.push({ id, cls, parts });
  return id;
}

const RECENT_LIMIT = 30;
let replaying = false;

function remember(text: string): void {
  if (replaying) { return; }
  game.recent.push(text);
  if (game.recent.length > RECENT_LIMIT) {
    game.recent.splice(0, game.recent.length - RECENT_LIMIT);
  }
}

/** 系统提示不写入最近文本，避免读档时反复堆叠。 */
export function pushSystem(text: string): void {
  const speech = /^["「『]/.test(text) || /["」』]$/.test(text);
  push(speech ? "para speech" : "para", withTerms(text));
}

export function pushParagraph(text: string): void {
  remember(text);
  const speech = /^["「『]/.test(text) || /["」』]$/.test(text);
  push(speech ? "para speech" : "para", withTerms(text));
}

/** 读档后把最近几段重新铺回行记，不清空上下文。 */
export function replayRecent(): void {
  const items = game.recent.filter(t => !t.startsWith("（读取存档"));
  replaying = true;
  for (const text of items) {
    pushParagraph(text);
  }
  replaying = false;
  game.recent = items;
}

/** 选择回声：“你选择了：……”。返回记录编号，用来滚到这里。 */
export function pushChosen(text: string): number {
  const line = `你选择了：${text}`;
  remember(line);
  return push("chosen", [{ text: line }]);
}

/** 获得物品的金色提示：〔获得 军府腰牌〕 */
export function pushGain(text: string): void {
  push("gain", [{ text }]);
}

/** 数值变化提示：〔气血 -3〕 */
export function pushDelta(text: string, bad: boolean): void {
  push("delta " + (bad ? "bad" : "good"), [{ text: `〔${text}〕` }]);
}

/** 战斗日志一行。返回记录编号，用来滚到这里。 */
export function pushCombatLog(text: string): number {
  return push("para combatlog", withTerms(text));
}

export function clearLog(): void {
  log.entries = [];
}

/** 给段落用的 {@attach}：段落出现时登记，消失时注销。 */
export function track(id: number) {
  return (node: Element) => {
    elements.set(id, node as HTMLElement);
    return () => {
      elements.delete(id);
    };
  };
}

/** 滚到某条记录。先把还没落到页面上的记录刷出来，才找得到它的段落。 */
export function scrollToEntry(id: number, behavior: ScrollBehavior = "smooth"): void {
  flushSync();
  const el = elements.get(id);
  if (el) { scrollToElement(el, behavior); }
}
