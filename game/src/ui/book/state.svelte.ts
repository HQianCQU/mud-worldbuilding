import { profileKey, readProfile } from "../../guidance";
import { game } from "../../state.svelte";
import { page, toast } from "../page.svelte";

export type BookTab = "map" | "codex" | "people" | "chron" | "guide";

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
  if (!profile.seenHints.includes("book")) { hint("book", "册中可查人物、见闻与玩法，翻阅不走日。", () => book.open); }
  else if (t === "map") { mapHint(); }
  book.renderKey++;
}

export function closeBook(): void {
  book.open = false;
}

function mapHint() {
  hint("map", "点城可查路程，确认前往才耗时。", () => book.open && book.tab === "map");
}
export function switchBookTab(t: BookTab): void {
  if (t === "map") { mapHint(); }
  book.tab = t;
  book.renderKey++;
}

export const profile = $state(readProfile(localStorage));
export function persist() {
  try {
    localStorage.setItem(profileKey, JSON.stringify(profile));
  } catch {
    toast("无法保存典藏与偏好");
  }
}
export function hint(id: string, message: string, visible: () => boolean) {
  if (!profile.prefs.tutorial || profile.seenHints.includes(id)) { return; }
  requestAnimationFrame(() => {
    if (document.hidden || !visible() || !profile.prefs.tutorial || profile.seenHints.includes(id)) { return; }
    toast(message);
    requestAnimationFrame(() => {
      if (!document.hidden && visible() && page.toastOn && page.toast === message && !profile.seenHints.includes(id)) {
        profile.seenHints.push(id);
        persist();
      }
    });
  });
}
