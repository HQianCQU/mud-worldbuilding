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
