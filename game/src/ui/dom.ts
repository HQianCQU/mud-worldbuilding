import { flushSync } from "svelte";

// 还需要直接碰页面元素的几个小工具

export const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** 让状态条闪一下。 */
export function pulse(el: HTMLElement): void {
  el.classList.remove("pulse");
  void el.offsetWidth;
  el.classList.add("pulse");
  window.setTimeout(() => el.classList.remove("pulse"), 620);
}

/**
 * 滚到元素处，给顶栏留出位置。
 * 先把组件里还没落到页面上的更新刷出来（比如章末结算卡会撑高页面），量到的位置才准。
 */
export function scrollToElement(target: HTMLElement, behavior: ScrollBehavior = "smooth"): void {
  flushSync();
  const top = target.getBoundingClientRect().top + window.scrollY - 74;
  window.scrollTo({ top: Math.max(0, top), behavior });
}

export function pct(v: number, max: number): string {
  if (!max) { return "0%"; }
  return Math.max(0, Math.min(100, (v / max) * 100)) + "%";
}
