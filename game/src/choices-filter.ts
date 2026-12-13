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
    const actionId = tags.find(t => t.startsWith("act:"));
    let id = actionId?.slice("act:".length) ?? "";
    if (!id) {
      const n = (occurrences.get(choice.text) ?? 0) + 1;
      occurrences.set(choice.text, n);
      id = `text-${hashText(choice.text)}-${n}`;
    }
    views.push({ id, index, text: choice.text, ways });
  });

  return views;
}

import { uses } from "./data/dispatches";
import { type Journal, risk } from "./journal";
import { getDay } from "./time";

const daysByText: Record<string, number> = {
  "留下，守烽燧": 1,
  "追那三个人，问沃野的情形": 1,
  "带阿六敦南下，去洛阳": 1,
  "讲价": 1,
  "演武换粮": 1,
  "去救阿六敦一家": 1,
  "独自出城": 1,
  "陪他去": 5,
  "劝他先走": 3,
  "不表态": 3,
  "沿官道查三日": 3,
  "逐户访查四日": 4,
};
export function preview(c: ChoiceView, j: Journal, money: number, has: (id: string) => boolean) {
  const days = c.id === "city_wait" ? 3 : c.id.startsWith("city_") ? 1 : daysByText[c.text] ?? 0;
  const price = c.id === "city_bribe" ? 10 : c.id === "buy_food" ? 20 : 0;
  const rule = uses.find(u => u.id === c.id);
  const item = rule?.item ?? (c.text === "用火折生火" ? "fire" : c.text === "吃一块干粮" ? "food" : undefined);
  const battle = ["读石板上的字", "把字拓下来", "伸手去摸铁柱", "硬闯粮仓"].includes(c.text);
  const reason = money < price ? "囊中钱不够" : rule?.due !== undefined && getDay() >= rule.due
    ? "已过封存时辰"
    : item && !has(item)
    ? "行囊里没有这件东西"
    : rule && !j.knowledge.includes(rule.clue)
    ? "你未见过原簿"
    : c.text === "答应查簿" && getDay() >= 9
    ? "已过约期"
    : "";
  const hints = [
    c.ways,
    days ? days + " 日" : "",
    price ? price + " 钱" : "",
    item === "ledger" ? "交出原件" : item ? "消耗一件" : "",
    battle ? "可能交手" : "",
    c.text === "硬撑" ? "伤势加重" : "",
    risk(j, days),
    reason,
  ];
  return { ...c, reason, ways: hints.filter(Boolean).join(" · ") };
}

export function cavePreview(j: Journal, days: number) {
  return j.knowledge.includes("caveTime")
    ? [days + " 日", risk(j, days)].filter(Boolean).join(" · ")
    : "洞中难辨昼夜，恐耽搁行程";
}
