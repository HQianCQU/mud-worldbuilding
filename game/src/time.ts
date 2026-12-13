/**
 * 世界时钟：所有“过几天”的唯一入口。
 *
 * 约定：day = 已经过的天数，day = 0 是开局第一日，状态栏显示 day + 1。
 * 截止事件在“进入截止日清晨”先结算，再交还行动机会：
 * 截止日 dueDay = 9 表示第十日清晨封账，第九日（day = 8）仍可交付。
 */

export type Deadline = {
  id: string;
  /** 第几天清晨封账；进入该日时先结算。 */
  dueDay: number;
  onClose?: () => void;
  closed: boolean;
  label?: string;
};

let worldDay = 0;
const deadlines = new Map<string, Deadline>();
const dayListeners = new Set<(day: number) => void>();

export function resetTime(day = 0): void {
  worldDay = Math.max(0, Math.floor(day));
  deadlines.clear();
  dayListeners.clear();
}

export function getDay(): number {
  return worldDay;
}

/** 显示给玩家的第几日：day = 0 显示第一日。 */
export function displayDay(day = worldDay): number {
  return day + 1;
}

export function formatDay(day = worldDay): string {
  return `第 ${displayDay(day)} 日`;
}

/** 登记一个截止事件；同 id 覆盖旧登记。 */
export function addDeadline(deadline: Omit<Deadline, "closed"> & { closed?: boolean }): void {
  deadlines.set(deadline.id, {
    ...deadline,
    closed: deadline.closed ?? false,
  });
}

export function removeDeadline(id: string): void {
  deadlines.delete(id);
}

export function isClosed(id: string): boolean {
  return deadlines.get(id)?.closed ?? false;
}

export function getDeadline(id: string): Deadline | undefined {
  return deadlines.get(id);
}

/** 每个新的一天开始时通知（结算完截止之后）。 */
export function onDay(fn: (day: number) => void): () => void {
  dayListeners.add(fn);
  return () => {
    dayListeners.delete(fn);
  };
}

function closeDueDeadlines(closedIds: string[]): void {
  const due = [...deadlines.values()]
    .filter(d => !d.closed && d.dueDay <= worldDay)
    .sort((a, b) => a.dueDay - b.dueDay || a.id.localeCompare(b.id));
  for (const d of due) {
    d.closed = true;
    closedIds.push(d.id);
    d.onClose?.();
  }
}

/** 过 n 天。逐日过与一次跳过多天走同一批边界，结果一致。 */
export function advanceDays(days: number): { closed: string[] } {
  const closed: string[] = [];
  const n = Math.max(0, Math.floor(days));
  for (let i = 0; i < n; i++) {
    worldDay++;
    // 清晨先封账，再处理这一天的行动与消息。
    closeDueDeadlines(closed);
    for (const fn of dayListeners) {
      fn(worldDay);
    }
  }
  return { closed };
}

/** 读档用：直接落到某一天，不重放已结束的剧情，但补齐已到期的截止。 */
export function setDay(day: number): void {
  worldDay = Math.max(0, Math.floor(day));
  const closed: string[] = [];
  closeDueDeadlines(closed);
}
