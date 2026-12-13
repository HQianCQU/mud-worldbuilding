import { profileKey, type quote, readProfile, redeem } from "../../guidance";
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
    toast(message, 7000);
    requestAnimationFrame(() => {
      if (!document.hidden && visible() && page.toastOn && page.toast === message && !profile.seenHints.includes(id)) {
        profile.seenHints.push(id);
        persist();
      }
    });
  });
}

export function confirmIdentity(offer: ReturnType<typeof quote>) {
  const current = readProfile(localStorage);
  const next = redeem(current.qualifications, offer);
  if (!next) {
    profile.qualifications = current.qualifications;
    toast("资格、报价或余额已变化，请重新查看。");
    return;
  }
  try {
    localStorage.setItem(profileKey, JSON.stringify({ ...current, qualifications: next }));
    profile.qualifications = next;
    toast("已解锁身份。");
  } catch {
    toast("保存失败，未扣点。");
  }
}
