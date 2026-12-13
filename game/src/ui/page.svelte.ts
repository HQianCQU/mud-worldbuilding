// 页面外框上零散的两处显示：顶栏的地名、底部浮出的 toast

export const page = $state({ place: "怀朔镇 · 第三烽燧", toast: "", toastOn: false });

/** 顶栏地名（剧本 # scene 标签、册·舆图「前往」会改它）。 */
export function setPlace(name: string): void {
  page.place = name;
}

let timer: number | undefined;
export function toast(msg: string): void {
  window.clearTimeout(timer);
  page.toast = msg;
  page.toastOn = true;
  timer = window.setTimeout(() => {
    page.toastOn = false;
  }, 1600);
}
