/** 死亡事件：由战斗等逻辑触发，界面层注册处理函数。 */
let handler: (() => void) | null = null;

export function onDeath(fn: () => void): void {
  handler = fn;
}

export function die(): void {
  handler?.();
}
