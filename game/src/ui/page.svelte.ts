// 页面外框上零散的两处显示：顶栏的地名、底部浮出的 toast

export const page = $state({ place: "怀朔镇 · 第三烽燧", toast: "", toastOn: false });

/** 顶栏地名（剧本 # scene 标签、册·舆图「前往」会改它）。 */
export function setPlace(name: string): void {
  page.place = name;
}

let timer: number | undefined;
/** 普通提示默认 2.6 秒；引导类提示传更长的时长。 */
export function toast(msg: string, duration = 2600): void {
  window.clearTimeout(timer);
  page.toast = msg;
  page.toastOn = true;
  if (duration <= 0) {
    return;
  }
  timer = window.setTimeout(() => {
    page.toastOn = false;
  }, duration);
}

/** 点提示可提前收起。 */
export function dismissToast(): void {
  window.clearTimeout(timer);
  page.toastOn = false;
}
