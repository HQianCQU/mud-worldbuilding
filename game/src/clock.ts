/** 可注入的时钟；测试里替换成固定值即可复现时间相关逻辑。 */
let clock: () => number = () => Date.now();

export function setClock(fn: () => number): void {
  clock = fn;
}

export function now(): number {
  return clock();
}
