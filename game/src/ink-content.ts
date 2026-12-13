import { agreement, dispatches, uses } from "./data/dispatches";
import { GLOSSARY, segments } from "./data/glossary";
import { ITEMS } from "./data/items";
import { dates } from "./volume";

/** 剧本里允许出现的标签。新增标签必须同时加到这里和 story.ts 的 handleTags。 */
const KNOWN_TAGS = new Set([
  "observe",
  "learn",
  "promise",
  "scene",
  "until",
  "ship",
  "travel",
  "volume_end",
  "death",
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
  "survival",
  "arrive",
  "room",
  "require",
  "act",
  "cost",
  "been",
  "chapter",
  "hub",
  "exit",
  "echo",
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
  return body.some(line => /^\s*[+*]/.test(line));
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
      if (key === "chapter" && !val) {
        issues.push(`${at} #chapter 缺少章节名`);
      }
      if (key === "echo" && !val) {
        issues.push(`${at} #echo 缺少回声文字`);
      }
      if (key === "been" && !val) {
        issues.push(`${at} #been 缺少标记 id`);
      }
      if (key === "cost" && !Number.isFinite(Number(val))) {
        issues.push(`${at} #cost 需要一个数字`);
      }
      if (key === "act" && !val) {
        issues.push(`${at} #act 缺少动作标识`);
      }
      if (
        (key === "until" && !Object.prototype.hasOwnProperty.call(dates, val))
        || (key === "travel" && !["block", "finish"].includes(val))
        || (key === "ship" && !/^[1-9][0-9]*$/.test(val))
      ) { issues.push(`${at} 无效参数 #${key}:${val}`); }
      if (key === "room" && !val) {
        issues.push(`${at} #room 缺少房间 id`);
      }
      if (key === "arrive" && !val) {
        issues.push(`${at} #arrive 缺少地点标识`);
      }
      if (key === "survival" && !val) {
        issues.push(`${at} #survival 缺少事件实例 id`);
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

  // 主枢纽必须留一个“推进/离开”出口，避免只有回环。
  for (const knot of knots) {
    const body = lines.slice(knot.start, knot.end);
    const hasTag = (tag: string) => body.some(line => new RegExp(`#\\s*${tag}\\b`).test(line));
    if (hasTag("hub") && !hasTag("exit")) {
      issues.push(`段 ${knot.name} 标了 # hub，但没有 # exit 推进出口`);
    }
  }

  issues.push(...checkGraph(lines, knots));
  if (knotNames.has("ch1_post")) { issues.push(...validateJournal(source)); }
  return issues;
}

/** 同时检查数据表和剧本中真正能触发的落点。 */
export function validateJournal(
  source: string,
  notes = segments,
  events = dispatches,
  rules = uses,
  promise = agreement,
) {
  const errors: string[] = [];
  const report = (id: string, msg: string, file = "data/dispatches.ts") => errors.push(file + " [" + id + "] " + msg);
  function unique(ids: string[], file: string) {
    const seen = new Set<string>();
    for (const id of ids) {
      if (!id || seen.has(id)) { report(id, "重复或缺失定义", file); }
      seen.add(id);
    }
    return seen;
  }
  unique(notes.map(s => s.id), "data/glossary.ts");
  unique(rules.map(s => s.id), "data/dispatches.ts");
  const ids = unique(events.map(s => s.occurrenceId), "data/dispatches.ts");
  const tags = (key: string) =>
    new Set(
      [...source.matchAll(/#\s*(observe|act|promise|learn):([\w\u4e00-\u9fff]+)/g)].filter(m => m[1] === key).map(m =>
        m[2]
      ),
    );
  const observed = tags("observe"), actions = tags("act");
  for (const s of notes) {
    if (
      !s.gate || !s.source || !GLOSSARY[s.term] || s.event && !ids.has(s.event)
      || !["遇见", "whiteFeather"].includes(s.gate) && !ids.has(s.gate) && !tags("learn").has(s.gate)
    ) {
      report(s.id, "缺揭示条件、来源或引用无效", "data/glossary.ts");
    }
  }
  for (const id of observed) {
    if (!ids.has(id) || GLOSSARY[id]) { report(id, "未定义见闻或纯术语生成见闻", "story.ink"); }
  }
  for (const e of events) {
    for (const ref of e.links ?? []) {
      if (!ids.has(ref.target) || ref.target === e.occurrenceId) {
        report(e.occurrenceId, "旁证悬空 " + ref.target);
      }
    }
    if (e.usable && !rules.some(r => r.clue === e.occurrenceId)) { report(e.occurrenceId, "可用线索缺少用途"); }
  }
  for (const r of rules) {
    if (
      !ids.has(r.clue) || !observed.has(r.clue) || !r.recipient || !actions.has(r.id) || r.item && !ITEMS[r.item]
      || r.consume && !r.item
    ) { report(r.id, "用途引用错误或无落点 " + r.clue); }
  }
  for (const id of tags("promise")) { if (id !== promise.evidence) { report(id, "未定义承诺", "story.ink"); } }
  if (
    !events.some(e => e.topic === promise.topic && e.occurrenceId === promise.evidence)
    || !observed.has(promise.evidence) || !tags("promise").has(promise.evidence)
  ) { report(promise.evidence, "承诺依据悬空"); }
  if (
    !observed.has("release")
    || !events.some(e => e.occurrenceId === "release" && e.topic === promise.topic && e.claim.trim())
  ) { report(promise.topic, "解除承诺无剧情依据"); }
  return errors;
}
