/** 点按反馈：给按钮一层淡金底和细金边，稍后自动还原。 */
export function pressFeedback(el: HTMLElement, ms = 200): void {
  const prevShadow = el.style.boxShadow;
  const prevBg = el.style.background;
  el.classList.add("pressed");
  el.style.boxShadow = "inset 0 0 0 1px var(--jin)";
  el.style.background = "rgba(198, 161, 91, 0.16)";
  setTimeout(() => {
    el.classList.remove("pressed");
    el.style.boxShadow = prevShadow;
    el.style.background = prevBg;
  }, ms);
}

/** 先亮一下再执行动作：用于点完会立刻换掉按钮的场景。 */
export function pressThen(el: HTMLElement, action: () => void, ms = 150): void {
  el.style.pointerEvents = "none";
  pressFeedback(el, ms + 120);
  setTimeout(action, ms);
}
