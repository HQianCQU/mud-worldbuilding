import { ITEMS } from "./data/items";

/** 剧本里允许出现的标签。新增标签必须同时加到这里和 story.ts 的 handleTags。 */
const KNOWN_TAGS = new Set([
  "observe",
  "learn",
  "promise",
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
  "checkpoint",
  "require",
  "act",
]);

const WAIT_TAGS = new Set(["await_combat", "await_trade", "await_chapter_question"]);

export class InkContentError extends Error {
  constructor(public readonly issues: string[]) {
    super(`剧本内容校验失败：\n${issues.join("\n")}`);
    this.name = "InkContentError";
  }
}

type KnotInfo = { name: string; start: number; end: number };

function parseKnots(lines: string[]): KnotInfo[] {
  const knots: KnotInfo[] = [];
  lines.forEach((line, i) => {
    const m = line.match(/^\s*===\s*(.+?)\s*===\s*$/);
    if (!m) {
      return;
    }
    const name = m[1];
    if (name === "END" || name === "END-") {
      return;
    }
    const prev = knots[knots.length - 1];
    if (prev) {
      prev.end = i;
    }
    knots.push({ name, start: i, end: lines.length });
  });
  return knots;
}

/** 只看无条件的 `-> 目标`，选项里的跳转不算（选项会回到玩家手里）。 */
function unconditionalTargets(body: string[]): string[] {
  const targets: string[] = [];
  for (const line of body) {
    if (line.trim().startsWith("*")) {
      continue;
    }
    // 只认顶格的跳转：选项分支里的 -> 是缩进的，不算无条件流转。
    const m = line.match(/^->\s*([\w-]+)/);
    if (m) {
      targets.push(m[1]);
    }
  }
  return targets;
}

function hasChoice(body: string[]): boolean {
  return body.some(line => line.trim().startsWith("*"));
}

function checkGraph(lines: string[], knots: KnotInfo[]): string[] {
  const issues: string[] = [];
  const byName = new Map(knots.map(k => [k.name, k]));
  const edges = new Map<string, string[]>();

  knots.forEach((knot, index) => {
    const body = lines.slice(knot.start + 1, knot.end);
    const out: string[] = [];
    let exits = false;

    for (const target of unconditionalTargets(body)) {
      if (target === "END") {
        exits = true;
        continue;
      }
      if (!byName.has(target)) {
        issues.push(`story.ink:${knot.start + 1}（段 ${knot.name}） 悬空跳转 "${target}"`);
        continue;
      }
      out.push(target);
    }

    if (hasChoice(body)) {
      exits = true;
    }

    if (!exits && out.length === 0) {
      const next = knots[index + 1];
      if (next) {
        out.push(next.name);
      } else {
        issues.push(`story.ink:${knot.start + 1}（段 ${knot.name}） 无出口分支`);
      }
    }

    edges.set(knot.name, out);
  });

  // 只看无条件跳转构成的环：A -> B -> A 会卡死；带选项的循环是允许的。
  const color = new Map<string, number>();
  const stack: string[] = [];
  const visit = (name: string): void => {
    color.set(name, 1);
    stack.push(name);
    for (const next of edges.get(name) ?? []) {
      const c = color.get(next) ?? 0;
      if (c === 0) {
        visit(next);
      } else if (c === 1) {
        const at = stack.indexOf(next);
        const cycle = [...stack.slice(at), next].join(" -> ");
        issues.push(`段 ${name} 与其他段构成循环依赖：${cycle}`);
      }
    }
    stack.pop();
    color.set(name, 2);
  };

  for (const knot of knots) {
    if ((color.get(knot.name) ?? 0) === 0) {
      visit(knot.name);
    }
  }

  return issues;
}

/** 编译前校验：标签、参数、返回段、同段互斥等待、悬空跳转、无出口分支与循环依赖。 */
export function validateInkSource(source: string): string[] {
  const issues: string[] = [];
  const lines = source.split("\n");
  const knots = parseKnots(lines);
  const knotNames = new Set(knots.map(k => k.name));
  const waitsBySegment = new Map<string, string[]>();

  let segment = "(文件头)";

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
      const val = (tm[2] ?? "").trim().replace(/\]$/, "").trim();
      const at = `story.ink:${lineNo}（段 ${segment}）`;

      if (!KNOWN_TAGS.has(key)) {
        issues.push(`${at} 未知标签 #${key}`);
        continue;
      }

      if (key === "require" && !val) {
        issues.push(`${at} #require 缺少条件`);
      }
      if (key === "act" && !val) {
        issues.push(`${at} #act 缺少动作标识`);
      }
      if (key === "checkpoint" && !val) {
        issues.push(`${at} #checkpoint 缺少检查点名`);
      }
      if (key === "scene" && !val) {
        issues.push(`${at} #scene 缺少场景名`);
      }
      if (key === "combat" && !val) {
        issues.push(`${at} #combat 缺少敌人名`);
      }
      if (key === "day" && !Number.isFinite(Number(val))) {
        issues.push(`${at} #day 需要一个数字，实际是 "${val}"`);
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

      if (key === "await_combat" || key === "await_trade") {
        if (!val) {
          issues.push(`${at} #${key} 缺少返回段`);
        } else if (!knotNames.has(val)) {
          issues.push(`${at} 悬空返回段 "${val}"`);
        }
      }
      if (key === "await_chapter_question") {
        const [chapterId, resume] = val.split("-");
        if (!chapterId || !resume) {
          issues.push(`${at} #await_chapter_question 需要“章id-返回段”`);
        } else if (!knotNames.has(resume)) {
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

  issues.push(...checkGraph(lines, knots));
  return issues;
}
