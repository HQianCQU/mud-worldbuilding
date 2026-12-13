import { type Segment, segments } from "./data/glossary";
import type { Journal } from "./journal";
export const options = { underline: "史注下划线", tutorial: "首次教学", notify: "记事通知", deadline: "期限提醒" };
export function defaults(simple = false) {
  return { underline: !simple, tutorial: !simple, notify: !simple, deadline: true };
}
export type Archive = { run: string; route: string; lines: string[] };
export type Profile = {
  qualifications: Qualifications;
  prefs: ReturnType<typeof defaults>;
  seenHints: string[];
  read: string[];
  archives: Archive[];
};
export const profileKey = "duantianlu.guide.v1";
export function readProfile(storage: Pick<Storage, "getItem">): Profile {
  let p: Partial<Profile> = {};
  const raw = storage.getItem(profileKey);
  const existed = raw !== null;
  try {
    p = JSON.parse(raw ?? "{}") ?? {};
  } catch {
    p = {};
  }
  const q = p.qualifications;
  const valid = q && Array.isArray(q.identities) && Array.isArray(q.unlocked)
    && Number.isSafeInteger(q.balance) && Number.isSafeInteger(q.version);
  const qualifications: Qualifications = valid
    ? {
      ...q,
      granted: Array.isArray(q.granted) ? q.granted : [],
      // 旧档没有点水流：只登记已达成的来源，不补发点数。
      legacyPoints: existed && !Array.isArray(q.granted),
    }
    : { version: 0, balance: 0, unlocked: [], identities: [], granted: [], legacyPoints: false };
  return {
    qualifications,
    prefs: { ...defaults(), ...p.prefs },
    seenHints: Array.isArray(p.seenHints) ? p.seenHints : [],
    read: Array.isArray(p.read) ? p.read : [],
    archives: Array.isArray(p.archives) ? p.archives : [],
  };
}
export function revealed(j: Journal, s: Segment) {
  return (s.gate === "遇见" || j.knowledge.includes(s.gate))
    && (!s.event
      || j.events.some(e => e.occurrenceId === s.event && e.happened !== undefined && e.happened <= e.learned));
}
export function encounter(j: Journal, name: string) {
  for (const s of segments) {
    if (s.term === name && revealed(j, s) && !j.segments.includes(s.id)) { j.segments.push(s.id); }
  }
}
export function comparison(j: Journal) {
  return j.events.filter(e => e.major).map(e =>
    e.occurrenceId === "fall"
      ? "史载怀朔陷落。此局你亲历城破。"
      : e.occurrenceId === "revolt"
      ? "史载沃野起兵。你从镇人口中得知乱事已延及六镇。"
      : ""
  ).filter(Boolean);
}
export function archive(p: Profile, j: Journal, run: string, route: string) {
  if (!run || p.archives.some(a => a.run === run)) { return; }
  p.archives.push({
    run,
    route,
    lines: [
      ...j.events.map(e => "第 " + (e.learned + 1) + " 日 · " + e.place + " · " + e.person + " · " + e.claim),
      ...comparison(j),
    ],
  });
}

// 仅接收档案中已经核实的条件，批注、史注和本局背包都不能充当资格。
export type Identity = {
  id: string;
  name: string;
  visible: boolean;
  requirements: { id: string; hint: string; cost: number; met: boolean }[];
};
export type Qualifications = {
  version: number;
  balance: number;
  unlocked: string[];
  identities: Identity[];
  /** 已经发过点的来源，防止重复发放。 */
  granted: string[];
  /** 旧档迁移标记：只登记来源，不补发点数。 */
  legacyPoints?: boolean;
};
export function quote(q: Qualifications, id: string) {
  const identity = q.identities.find(i => i.id === id);
  if (!identity?.visible || q.unlocked.includes(id)) { return null; }
  const missing = [...new Map(identity.requirements.filter(r => !r.met).map(r => [r.id, r])).values()];
  if (missing.some(r => !Number.isSafeInteger(r.cost) || r.cost < 0)) { return null; }
  return { id, version: q.version, missing, cost: missing.reduce((sum, r) => sum + r.cost, 0) };
}
export function redeem(q: Qualifications, offer: ReturnType<typeof quote>) {
  if (!offer) { return null; }
  const current = quote(q, offer.id);
  if (!current || current.cost > q.balance || JSON.stringify(current) !== JSON.stringify(offer)) { return null; }
  return { ...q, version: q.version + 1, balance: q.balance - current.cost, unlocked: [...q.unlocked, offer.id] };
}
