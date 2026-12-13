import { game } from "../../state.svelte";

export type BookTab = "map" | "codex" | "people" | "chron";

/** 「册」的开关、当前页签与抄本今译开关。 */
export const book = $state({
  open: false,
  tab: "map" as BookTab,
  /** 每次打开或点页签都加一，让当前页重新生成（舆图信息栏复位、年表重新读记录）。 */
  renderKey: 0,
  showTrans: true,
});

export function openBook(t: BookTab): void {
  if (!game.story) { return; }
  book.tab = t;
  book.open = true;
  book.renderKey++;
}

export function closeBook(): void {
  book.open = false;
}

export function switchBookTab(t: BookTab): void {
  book.tab = t;
  book.renderKey++;
}
