import type { DiscoverableIdentity } from "./data/identity";
import { POINT_SOURCES } from "./data/identity";
import type { Qualifications } from "./guidance";

/** 从本局/档案记录推导已经达成的点数来源。 */
export function earnedPointSources(meta: { achievements: string[]; endings: string[] }): string[] {
  const ids: string[] = [];
  if (meta.endings.length) {
    ids.push("any_ending");
  }
  for (const id of ["ach_wolf_win", "ach_echo_iron", "ach_echo_old"]) {
    if (meta.achievements.includes(id)) {
      ids.push(id);
    }
  }
  return ids;
}

/**
 * 旧档第一次同步：只把已经达成的来源登记进流水，不补发点数。
 * 之后新达成的成就仍会正常发点。
 */
export function migrateLegacyGrants(q: Qualifications, earned: string[]): Qualifications {
  if (!q.legacyPoints) {
    return q;
  }
  const granted = [...new Set([...(q.granted ?? []), ...earned])];
  return { ...q, version: q.version + 1, granted, legacyPoints: false };
}

/**
 * 发放点数：每个来源只发一次。
 * 旧档先走 migrateLegacyGrants，不补发也不会漏掉以后的新来源。
 */
export function awardPoints(
  q: Qualifications,
  earned: string[],
): { q: Qualifications; awarded: string[] } {
  const granted = q.granted ?? [];
  const fresh = [...new Set(earned)].filter(id => POINT_SOURCES.some(s => s.id === id) && !granted.includes(id));
  if (!fresh.length) {
    return { q, awarded: [] };
  }
  const nextGranted = [...granted, ...fresh];
  if (q.legacyPoints) {
    return {
      q: { ...q, version: q.version + 1, granted: nextGranted, legacyPoints: false },
      awarded: [],
    };
  }
  const points = POINT_SOURCES.filter(s => fresh.includes(s.id)).reduce((n, s) => n + s.points, 0);
  return {
    q: { ...q, version: q.version + 1, balance: q.balance + points, granted: nextGranted },
    awarded: fresh,
  };
}

/** 把一局里看到的亲历条件和拿到的证物写进资格档案，不动点价与余额。 */
export function syncIdentity(
  q: Qualifications,
  cfg: DiscoverableIdentity,
  facts: { witnessed: string[]; evidence: string[] },
): { q: Qualifications; becameVisible: boolean } {
  const existing = q.identities.find(i => i.id === cfg.id);
  const wasVisible = existing?.visible ?? false;

  const requirements = [
    ...cfg.witnessed.map(w => ({
      id: w.id,
      hint: w.label,
      cost: 0,
      met: facts.witnessed.includes(w.id) || existing?.requirements.some(r => r.id === w.id && r.met) === true,
    })),
    ...cfg.supplements.map(s => ({
      id: s.id,
      hint: s.clue,
      cost: s.pointCost,
      met: facts.evidence.includes(s.evidenceItemId)
        || existing?.requirements.some(r => r.id === s.id && r.met) === true,
    })),
  ];

  const visible = cfg.witnessed.every(w => requirements.some(r => r.id === w.id && r.met));
  const identity = {
    id: cfg.id,
    name: cfg.name,
    visible,
    requirements,
  };
  const identities = existing
    ? q.identities.map(i => (i.id === cfg.id ? identity : i))
    : [...q.identities, identity];

  return {
    q: { ...q, version: q.version + 1, identities },
    becameVisible: visible && !wasVisible,
  };
}
