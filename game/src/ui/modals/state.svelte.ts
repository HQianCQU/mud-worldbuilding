import { segments } from "../../data/glossary";
import { GLOSSARY } from "../../data/glossary";
import { ITEMS } from "../../data/items";
import { addItem } from "../../inventory";
import { loadMeta, type Meta } from "../../meta";
import { game } from "../../state.svelte";
import { jumpTo, resolvePending } from "../../story";
import { hint, persist, profile } from "../book/state.svelte";
import { toast } from "../page.svelte";

// 三个弹层的开关与内容：名词解释（抄本人物卡也借用它）、结局与成就、货郎

export const term = $state({ open: false, tag: "", name: "", desc: "" });

export function openTerm(name: string): void {
  const t = GLOSSARY[name];
  if (!t) { return; }
  const parts = segments.filter(s => s.term === name && game.journal.segments.includes(s.id));
  if (!parts.length) { return; }
  for (const s of parts) { if (!profile.read.includes(s.id)) { profile.read.push(s.id); } }
  persist();
  term.tag = parts[0].category;
  term.name = t.title;
  term.desc = parts.map(s => s.body + " 【" + s.source + "】").join("\n");
  term.open = true;
}

export function openScrapCard(name: string, meta: string, body: string, tag: string): void {
  term.tag = tag;
  term.name = name;
  term.desc = `${meta}。${body}`;
  term.open = true;
}

export function closeTerm(): void {
  term.open = false;
}

export const achievements = $state({ open: false, meta: null as Meta | null });

/** 打开时读一次跨周目记录。 */
export function openAchievements(): void {
  achievements.meta = loadMeta();
  achievements.open = true;
}

export function closeAchievements(): void {
  achievements.open = false;
}

// 货郎：目前只有序章天亮时这一处，关掉后回到 dawn_choices
export const trade = $state({ open: false });

let tradePendingId = "";

export function openTrade(pendingId: string, _resume: string): void {
  tradePendingId = pendingId;
  trade.open = true;
  hint("trade", "货郎只收钱，关窗即可离开。", () => trade.open);
}

export function closeTrade(): void {
  trade.open = false;
  const p = resolvePending(tradePendingId);
  tradePendingId = "";
  if (!p) { return; }
  jumpTo(p.resume || "dawn_choices");
}

export function buy(id: string, price: number): void {
  if (game.money.qian < price) {
    toast("钱不够");
    return;
  }
  game.money.qian -= price;
  addItem(id);
  toast(`买了${ITEMS[id].name}`);
}
