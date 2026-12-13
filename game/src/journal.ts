import type { InvItem } from "./state.svelte";
import { getDay } from "./time";

export type Observation = {
  occurrenceId: string;
  topic: string;
  claim: string;
  source: "亲见" | "传闻" | "文书" | "记忆";
  person: string;
  place: string;
  happened?: number;
  learned: number;
  /** 最早可获知的日与地点；不满足时不能学。 */
  availableDay?: number;
  availablePlace?: string;
  major?: boolean;
  direction?: string;
  links?: { kind: "更正" | "冲突" | "佐证"; target: string }[];
};
type Outcome = "办妥" | "失约" | "放弃" | "不了了之";
export type Matter = {
  topic: string;
  person: string;
  place: string;
  evidence: string;
  due?: number;
  criterion: "启程" | "交付";
  departed?: number;
  outcome?: Outcome;
  basis?: string;
};
export type Journal = {
  knowledge: string[];
  segments: string[];
  events: Observation[];
  matters: Matter[];
  followed: string[];
  hidden: string[];
  notes: Record<string, string>;
  pending: boolean;
  uses: { interaction: string; use: string; occurrenceId: string }[];
};
export const backgrounds: Record<string, string> = {
  junhu: "军府管着六镇的粮。沃野一乱，下一趟粮车还来么？",
  bianmin: "沃野在怀朔西头。风雪封了小路，西来的逃户都得过这道关。",
  taixuesheng: "朝廷迁都洛阳，镇兵却世代不得离籍。奏章里只写了个「饥」字。",
};
export function newJournal(origin = ""): Journal {
  return {
    knowledge: Object.prototype.hasOwnProperty.call(backgrounds, origin) ? [origin] : [],
    segments: [],
    events: [],
    matters: [],
    followed: [],
    hidden: [],
    notes: {},
    pending: false,
    uses: [],
  };
}
export function learn(j: Journal, key: string) {
  if (!j.knowledge.includes(key)) { j.knowledge.push(key); }
}
export function recordObservation(
  j: Journal,
  e: Omit<Observation, "learned">,
  learnedDay = getDay(),
) {
  if (j.events.some(x => x.occurrenceId === e.occurrenceId)) { return false; }
  j.events.push({ ...e, learned: learnedDay });
  learn(j, e.occurrenceId);
  j.pending = true;
  return true;
}

/** 按地点与最早可获知日收消息；异地、未到日都不进年表。 */
export function recordObservationAt(
  j: Journal,
  e: Omit<Observation, "learned">,
  day: number,
  place: string,
): boolean {
  if (e.availableDay !== undefined && day < e.availableDay) {
    return false;
  }
  if (e.availablePlace !== undefined && e.availablePlace !== place) {
    return false;
  }
  return recordObservation(j, e, day);
}
export function flushNotice(j: Journal) {
  const pending = j.pending;
  j.pending = false;
  return pending;
}
export function toggle(list: string[], id: string) {
  const index = list.indexOf(id);
  if (index < 0) { list.push(id); }
  else { list.splice(index, 1); }
}
export function acceptPromise(j: Journal, m: Matter) {
  if (
    j.matters.some(x => x.topic === m.topic)
    || !j.events.some(x => x.occurrenceId === m.evidence && x.topic === m.topic)
  ) { return false; }
  j.matters.push({ ...m });
  if (!j.followed.includes(m.topic)) { j.followed.push(m.topic); }
  j.pending = true;
  return true;
}
export function overdue(m: Matter, day = getDay()) {
  return m.due !== undefined && (m.criterion === "启程" ? m.departed ?? day : day) >= m.due;
}
export function settle(j: Journal, topic: string, result: Outcome, basis: string) {
  const m = j.matters.find(x => x.topic === topic);
  if (
    !m || m.outcome || !j.events.some(x => x.topic === topic && x.occurrenceId === basis)
    || (result === "放弃" && basis !== "release")
  ) { return false; }
  m.outcome = result;
  m.basis = basis;
  j.pending = true;
  return true;
}
export type Use = {
  id: string;
  clue: string;
  recipient: string;
  item?: string;
  consume?: boolean;
  due?: number;
  requires?: string;
};
export function resolveUse(j: Journal, bag: InvItem[], rule: Use, recipient: string, interaction: string) {
  const previous = j.uses.find(x => x.interaction === interaction && x.use === rule.id && x.occurrenceId === rule.clue);
  if (recipient !== rule.recipient) { return false; }
  if (previous) { return true; }
  if (
    !j.events.some(x => x.occurrenceId === rule.clue) || (rule.requires && !j.knowledge.includes(rule.requires))
    || (rule.due !== undefined && getDay() >= (j.matters.find(m => m.topic === "查簿")?.due ?? rule.due))
  ) { return false; }
  if (rule.item) {
    const index = bag.findIndex(x => x.id === rule.item && x.count > 0);
    if (index < 0) { return false; }
    if (rule.consume && --bag[index].count === 0) { bag.splice(index, 1); }
  }
  j.uses.push({ interaction, use: rule.id, occurrenceId: rule.clue });
  return true;
}
export const tabs = ["全部", "纪年", "线索", "未竟", "已结", "已隐藏"] as const;
export function selectJournal(j: Journal, tab: typeof tabs[number] = "全部") {
  const groups = new Map<string, Observation[]>();
  for (const e of j.events) {
    if (j.hidden.includes(e.topic) !== (tab === "已隐藏")) { continue; }
    if (tab === "纪年" && !e.major || tab === "线索" && e.major) { continue; }
    const group = groups.get(e.topic) ?? [];
    group.push(e);
    groups.set(e.topic, group);
  }
  return [...groups].map(([topic, events]) => {
    const matter = j.matters.find(m => m.topic === topic);
    const last = events[events.length - 1];
    return { topic, events, matter, last, first: events[0].learned, following: j.followed.includes(topic) };
  }).filter(r => tab === "未竟" ? r.following && !r.matter?.outcome : tab !== "已结" || r.matter?.outcome)
    .sort((a, b) =>
      b.last.learned - a.last.learned || Number(!!b.last.major) - Number(!!a.last.major)
      || j.events.indexOf(a.last) - j.events.indexOf(b.last)
    );
}
export function risk(j: Journal, days: number) {
  return j.matters.filter(m => !m.outcome && !overdue(m) && overdue(m, getDay() + days) && m.criterion === "交付").map(
    m => m.topic + "恐误期",
  ).join("、");
}
