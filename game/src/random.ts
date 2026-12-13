/**
 * 本局可复现的随机数。
 * 战斗判定、问题池抽题都用这里，测试时 seedRng(固定种子) 即可复现同一串结果。
 */
let state = 0x9e3779b9;

/** 设置种子；同一个种子得到同一串随机数。 */
export function seedRng(seed: number): void {
  state = seed >>> 0;
}

/** 0 ≤ x < 1。 */
export function random(): number {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** 1 ≤ x ≤ n 的整数。 */
export function randomInt(n: number): number {
  return Math.floor(random() * n) + 1;
}
