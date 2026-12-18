// 显示用的小工具

/** 隐藏属性只给说法，不给数字。 */
export function qual(v: number): string {
  if (v >= 7) { return "十分沉重"; }
  if (v >= 5) { return "明显"; }
  if (v >= 3) { return "有一些"; }
  return "几乎不计";
}
