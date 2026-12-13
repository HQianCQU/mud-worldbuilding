import { Compiler } from "inkjs/full";
import inkSource from "../content/story.ink?raw";
import type { CombatSnapshot } from "./combat";
import { ITEMS } from "./data/items";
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
  startCombat(pendingId: string, enemy: string, resume: string, snapshot?: CombatSnapshot): void;
  openTrade(pendingId: string, resume: string): void;
  chapterQuestion(pendingId: string, chapterId: string, resume: string): void;
  /** 剧本停在选项上，刷新选项与状态。 */
  idle(): void;
}

let view: StoryView;

export function bindView(v: StoryView): void {
  view = v;
}

// ── 待处理交互 ───────────────────────────────────────────────
// 任一时刻最多一个控制方：战斗 / 交易 / 章首提问。界面拿到的 id 是唯一凭据，
// 双击、旧页面回调、重复事件都因为 id 对不上而被忽略。

export type PendingKind = "combat" | "trade" | "chapterQuestion";

export type Pending = {
  kind: PendingKind;
  id: string;
  /** 结束后回到剧本的哪个 knot。 */
  resume: string;
  /** 交互实例序号，也用于拒绝过期回调。 */
  version: number;
  enemy?: string;
  chapterId?: string;
  /** 可序列化载荷：目前只有战斗快照。 */
  payload?: PendingPayload;
};

export type PendingPayload = { combat?: CombatSnapshot };

let pending: Pending | null = null;
let pendingSeq = 0;

function createPending(data: Omit<Pending, "id" | "version">): Pending {
  pendingSeq += 1;
  return { ...data, id: `ink-${pendingSeq}`, version: pendingSeq };
}

/** 更新待处理交互的载荷（战斗中每次出手后写入快照）。 */
export function setPendingPayload(payload: PendingPayload): void {
  if (!pending) {
    return;
  }
  pending = { ...pending, payload };
}

/** 当前待处理交互；没有则为 null。 */
export function getPending(): Pending | null {
  return pending;
}

/** 取走并清空某个待处理交互。id 不匹配时返回 null，调用方不执行任何动作。 */
export function resolvePending(id: string): Pending | null {
  if (!pending || pending.id !== id) {
    return null;
  }
  const resolved = pending;
  pending = null;
  return resolved;
}

export function clearPending(): void {
  pending = null;
}

/** 读档后把存档里的待处理交互装回来。 */
export function restorePending(data: Pending | null | undefined): void {
  pending = data ?? null;
}

/**
 * 旧存档没有待处理对象：若停在狼战等待点，补一个战斗实例。
 * 只在"没有待处理对象且 ink 停在狼战段"时生效，返回是否恢复。
 */
export function recoverLegacyWolfFight(): boolean {
  if (pending || !game.story) {
    return false;
  }
  const path = String(game.story.state?.currentPathString ?? "");
  if (!path.includes("wolf") || String(inkVar("combat_result") ?? "") !== "") {
    return false;
  }
  pending = createPending({ kind: "combat", resume: "wolf_after", enemy: "wolf" });
  return true;
}

/** 把当前待处理交互重新交给界面（读档、恢复时用）。 */
export function resumePending(): boolean {
  if (!pending) {
    return false;
  }
  dispatchPending(pending);
  return true;
}

function dispatchPending(p: Pending): void {
  if (!p) {
    return;
  }
  if (p.kind === "combat") {
    view.startCombat(p.id, p.enemy ?? "wolf", p.resume, p.payload?.combat);
    return;
  }
  if (p.kind === "trade") {
    view.openTrade(p.id, p.resume);
    return;
  }
  view.chapterQuestion(p.id, p.chapterId ?? "", p.resume);
}

// ── 内容校验 ─────────────────────────────────────────────────

const KNOWN_TAGS = new Set([
  "scene",
  "chapter_end",
  "combat",
  "combat_end",
  "await_combat",
  "await_trade",
  "await_chapter_question",
  "trade",
  "item",
  "money",
  "day",
  "way",
]);

const WAIT_TAGS = new Set(["await_combat", "await_trade", "await_chapter_question"]);

export class InkContentError extends Error {
  constructor(public readonly issues: string[]) {
    super(`剧本内容校验失败：\n${issues.join("\n")}`);
    this.name = "InkContentError";
  }
}

/** 编译前校验：未知标签、缺参数、悬空返回段、同段互斥等待。 */
export function validateInkSource(source: string): string[] {
  const issues: string[] = [];
  const knots = new Set<string>();
  const lines = source.split("\n");

  for (const line of lines) {
    const m = line.match(/^\s*===\s*(.+?)\s*===\s*$/);
    if (m && m[1] !== "END" && m[1] !== "END-") {
      knots.add(m[1]);
    }
  }

  let segment = "(文件头)";
  const waitsBySegment = new Map<string, string[]>();

  lines.forEach((line, i) => {
    const lineNo = i + 1;
    const knot = line.match(/^\s*===\s*(.+?)\s*===\s*$/);
    if (knot) {
      segment = knot[1];
    }

    const tagRe = /#\s*([a-zA-Z_][\w]*)(?::([^#]*))?/g;
    let tm: RegExpExecArray | null;
    while ((tm = tagRe.exec(line)) !== null) {
      const key = tm[1];
      const val = (tm[2] ?? "").trim();
      const at = `story.ink:${lineNo}（段 ${segment}）`;

      if (!KNOWN_TAGS.has(key)) {
        issues.push(`${at} 未知标签 #${key}`);
        continue;
      }

      if (key === "scene" && !val) {
        issues.push(`${at} #scene 缺少场景名`);
      }
      if (key === "combat" && !val) {
        issues.push(`${at} #combat 缺少敌人名`);
      }
      if (key === "money" && !Number.isFinite(Number(val))) {
        issues.push(`${at} #money 需要一个数字，实际是 "${val}"`);
      }
      if (key === "item") {
        const [id, cnt] = val.split(",");
        if (!id) {
          issues.push(`${at} #item 缺少物品 id`);
        } else if (!ITEMS[id]) {
          issues.push(`${at} #item 引用了未登记物品 "${id}"`);
        }
        if (cnt !== undefined && !Number.isFinite(Number(cnt))) {
          issues.push(`${at} #item 的数量不是数字："${cnt}"`);
        }
      }

      if (key === "await_combat") {
        if (!val) {
          issues.push(`${at} #await_combat 缺少返回段`);
        } else if (!knots.has(val)) {
          issues.push(`${at} 悬空返回段 "${val}"`);
        }
      }
      if (key === "await_trade") {
        if (!val) {
          issues.push(`${at} #await_trade 缺少返回段`);
        } else if (!knots.has(val)) {
          issues.push(`${at} 悬空返回段 "${val}"`);
        }
      }
      if (key === "await_chapter_question") {
        const [chapterId, resume] = val.split("-");
        if (!chapterId || !resume) {
          issues.push(`${at} #await_chapter_question 需要“章id-返回段”`);
        } else if (!knots.has(resume)) {
          issues.push(`${at} 悬空返回段 "${resume}"`);
        }
      }

      if (WAIT_TAGS.has(key)) {
        const list = waitsBySegment.get(segment) ?? [];
        list.push(key);
        waitsBySegment.set(segment, list);
      }
    }
  });

  for (const [seg, waits] of waitsBySegment) {
    if (waits.length > 1) {
      issues.push(`段 ${seg} 同时出现多个等待标签：${waits.join("、")}`);
    }
  }

  return issues;
}

// ── 剧本推进 ─────────────────────────────────────────────────

/** 重新编译剧本，开始新的一局。读档也先走这里。 */
export function compileStory(): void {
  const issues = validateInkSource(inkSource);
  if (issues.length) {
    throw new InkContentError(issues);
  }
  pending = null;
  pendingSeq = 0;
  game.story = new Compiler(inkSource).Compile();
  game.ended = false;
}

function tagValue(raw: string): [string, string] {
  const s = raw.trim();
  const i = s.indexOf(":");
  return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i + 1).trim()];
}

function handleTags(tags: string[]): void {
  for (const raw of tags) {
    const [key, val] = tagValue(raw);
    switch (key) {
      case "scene":
        view.scene(val);
        break;
      case "chapter_end":
        game.ended = true;
        recordChronicle(String(inkVar("route") ?? ""), Number(inkVar("day")) || 0);
        break;
      case "combat":
        view.combatHud(val || "敌");
        break;
      case "combat_end":
        view.combatHud(null);
        break;
      case "trade":
        // 标记交易类型，目前不参与显示；待处理对象由 await_trade 建立。
        break;
      case "await_combat":
        pending = createPending({ kind: "combat", resume: val || "wolf_after", enemy: "wolf" });
        break;
      case "await_trade":
        pending = createPending({ kind: "trade", resume: val || "dawn_choices" });
        break;
      case "await_chapter_question": {
        const [chapterId, resume] = val.split("-");
        pending = createPending({ kind: "chapterQuestion", chapterId, resume: resume || "ch1_city" });
        break;
      }
      case "item": {
        const [id, cnt] = val.split(",");
        if (id) {
          addItem(id, Number(cnt ?? 1) || 1);
        }
        break;
      }
      case "money":
        game.money.qian += Number(val) || 0;
        break;
      default:
        console.error(`[ink] 未知标签 #${key}，位置 ${game.story?.state?.currentPathString ?? "?"}`);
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
    if (t) {
      view.paragraph(t);
    }
    if (pending || game.ended) {
      break;
    }
  }
  inkChanged();
  if (pending) {
    dispatchPending(pending);
    return;
  }
  view.idle();
}

/** 选第 i 个选项并往下读。有待处理交互时不允许再选。 */
export function choose(i: number): void {
  if (pending) {
    return;
  }
  game.story.ChooseChoiceIndex(i);
  next();
}

/** 跳到剧本里某个节点并往下读。只在结算完待处理交互后调用。 */
export function jumpTo(path: string): void {
  game.story.ChoosePathString(path);
  next();
}
