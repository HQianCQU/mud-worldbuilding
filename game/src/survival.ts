/** 寒夜、饥荒等生存结算：按触发实例去重，读档也不能重算。 */

export type SurvivalState = {
  /** 已经结算过的触发实例 id。 */
  settled: string[];
};

export function createSurvival(): SurvivalState {
  return { settled: [] };
}

/** 同一实例只结算一次；返回是否真的执行了。 */
export function settleOnce(state: SurvivalState, eventId: string, apply: () => void): boolean {
  if (!eventId || state.settled.includes(eventId)) {
    return false;
  }
  state.settled.push(eventId);
  apply();
  return true;
}
