import { segments } from "../../data/glossary";
import { GLOSSARY } from "../../data/glossary";
import { ITEMS, TRADE_GOODS } from "../../data/items";
import { buyPrice, type PriceFactors } from "../../economy";
import { addItem } from "../../inventory";
import { loadMeta, type Meta } from "../../meta";
import { game } from "../../state.svelte";
import { jumpTo, resolvePending } from "../../story";
import { hint, persist, profile, syncRewards } from "../book/state.svelte";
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
  syncRewards();
  achievements.meta = loadMeta();
  achievements.open = true;
}

export function closeAchievements(): void {
  achievements.open = false;
}

// 货郎：目前只有序章天亮时这一处，关掉后回到 dawn_choices
export const trade = $state({ open: false });

export type TradeQuote = { id: string; price: number; version: number };

/** 货郎的当前报价与版本；成交前必须复核版本。 */
export const tradeQuotes = $state<TradeQuote[]>([]);
let quoteVersion = 0;

/** 货郎这一带的行情：乱世加价、饥荒再加。 */
const MERCHANT_FACTORS: PriceFactors = { region: 100, war: 125, famine: 150 };

function refreshQuotes(): void {
  quoteVersion += 1;
  tradeQuotes.length = 0;
  for (const g of TRADE_GOODS) {
    if (!ITEMS[g.id]) {
      continue;
    }
    tradeQuotes.push({
      id: g.id,
      price: buyPrice(g.price, MERCHANT_FACTORS),
      version: quoteVersion,
    });
  }
}

let tradePendingId = "";

export function openTrade(pendingId: string, _resume: string): void {
  tradePendingId = pendingId;
  refreshQuotes();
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

export function buy(id: string, price: number, version: number): void {
  if (version !== quoteVersion) {
    toast("报价已变，请重新询价");
    return;
  }
  const quote = tradeQuotes.find(q => q.id === id);
  if (!quote || quote.price !== price) {
    toast("报价已变，请重新询价");
    return;
  }
  if (game.money.qian < quote.price) {
    toast("钱不够");
    return;
  }
  game.money.qian -= quote.price;
  addItem(id);
  refreshQuotes();
  toast(`买了${ITEMS[id].name}`);
}
