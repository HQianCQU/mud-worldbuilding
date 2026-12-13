import { evalCondition, type Facts } from "./conditions";

/** ink 的原始选项（只保留筛选需要的字段）。 */
export type RawChoice = { text: string; tags?: string[] };

export type ChoiceView = {
  /** 稳定动作标识：优先用 ink 的 act 标签，没有则按文本哈希生成。 */
  id: string;
  /** 在 ink 原数组里的下标；隐藏项不会出现在视图里。 */
  index: number;
  text: string;
  ways: string;
  /** 选项标注的耗日；来自 # cost 标签，不参与结算。 */
  costDays?: number;
  /** 是否已去过，来自 # been 标签；由界面用符号标记。 */
  been?: boolean;
  /** 章节入口标签，如“开始第一章”；界面用金色小字。 */
  chapter?: string;
  /** 选择后的一句非数值反馈，由作者写。 */
  echo?: string;
};

function hashText(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
}

/**
 * 过滤秘密选项并生成展示数据。
 * 隐藏项在视图里完全不存在，不预留序号、提示或无障碍标签；
 * 点击按 id 回查原始 index，不能按过滤后的序号选。
 */
export function buildChoiceViews(raw: RawChoice[], facts: Facts): ChoiceView[] {
  const occurrences = new Map<string, number>();
  const views: ChoiceView[] = [];

  raw.forEach((choice, index) => {
    const tags = choice.tags ?? [];
    const require = tags.find(t => t.startsWith("require:"));
    if (require && !evalCondition(require.slice("require:".length), facts)) {
      return;
    }
    const ways = tags
      .filter(t => t.startsWith("way:"))
      .map(t => t.slice("way:".length))
      .join(" · ");
    const cost = tags.find(t => t.startsWith("cost:"));
    const costDays = cost ? Number(cost.slice("cost:".length)) : undefined;
    const chapterTag = tags.find(t => t.startsWith("chapter:"));
    const echoTag = tags.find(t => t.startsWith("echo:"));
    const beenTag = tags.find(t => t.startsWith("been:"));
    const been = beenTag ? Boolean(facts[beenTag.slice("been:".length)]) : undefined;
    const actionId = tags.find(t => t.startsWith("act:"));
    let id = actionId?.slice("act:".length) ?? "";
    if (!id) {
      const n = (occurrences.get(choice.text) ?? 0) + 1;
      occurrences.set(choice.text, n);
      id = `text-${hashText(choice.text)}-${n}`;
    }
    views.push({
      id,
      index,
      text: choice.text,
      ways,
      costDays: Number.isFinite(costDays) ? costDays : undefined,
      been,
      chapter: chapterTag?.slice("chapter:".length),
      echo: echoTag?.slice("echo:".length),
    });
  });

  return views;
}

import { agreement, uses } from "./data/dispatches";
import { type Journal, risk } from "./journal";
import { getDay } from "./time";

const daysByAction: Record<string, number> = {
  "stay": 1,
  "chase": 1,
  "south": 1,
  "haggle": 1,
  "drill": 1,
  "rescue": 1,
  "escape": 1,
  "accompany": 5,
  "advise": 3,
  "silent": 3,
  "fast": 3,
  "slow": 4,
};
export function preview(c: ChoiceView, j: Journal, money: number, has: (id: string) => boolean) {
  const days = c.id === "city_wait" ? 3 : c.id.startsWith("city_") ? 1 : daysByAction[c.id] ?? 0;
  const price = c.id === "city_bribe" ? 10 : c.id === "buy_food" ? 20 : 0;
  const rule = uses.find(u => u.id === c.id);
  const item = rule?.item ?? (c.id === "fire" ? "fire" : c.id === "food" ? "food" : undefined);
  const battle = ["stone", "rub", "touch", "raid"].includes(c.id);
  const reason = c.id === "accuse" && !j.events.some(e => e.occurrenceId === "receipt")
    ? "手里只有两造口供，尚无凭据"
    : money < price
    ? "囊中钱不够"
    : rule?.due !== undefined && getDay() >= (j.matters.find(m => m.topic === "查簿")?.due ?? rule.due)
    ? "已过封存时辰"
    : item && !has(item)
    ? "行囊里没有这件东西"
    : rule && !j.knowledge.includes(rule.clue)
    ? "你未见过原簿"
    : c.id === "accept" && getDay() >= (j.events.find(e => e.occurrenceId === "request")?.learned ?? 0) + agreement.due!
    ? "已过约期"
    : "";
  const hints = [
    c.ways,
    c.id === "cave" ? cavePreview(j, days) : days ? days + " 日" : "",
    price ? price + " 钱" : "",
    item === "ledger" ? "交出原件" : item ? "消耗一件" : "",
    battle ? "可能交手" : "",
    c.id === "endure" ? "伤势加重" : "",
    c.id === "wake" ? "耗费体力" : "",
    c.id === "accept" ? "第十日晨封存" : "",
    ...j.matters.filter(m => !m.outcome && m.due !== undefined).map(m =>
      "第 " + (m.due! + 1) + " 日晨前" + m.criterion
    ),
    c.id === "cave" ? "" : risk(j, days),
    reason,
  ];
  return { ...c, reason, ways: hints.filter(Boolean).join(" · ") };
}

export function cavePreview(j: Journal, days: number) {
  return j.knowledge.includes("caveTime")
    ? [days + " 日", risk(j, days)].filter(Boolean).join(" · ")
    : "洞中难辨昼夜，恐耽搁行程";
}
