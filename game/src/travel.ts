import { type MapRoute, road, siteName } from "./data/map";
import { advanceDays, getDay } from "./time";

/** 唯一位置：正在走的路段，或已经抵达的地点。 */
export type Journey = {
  id: string;
  from: string;
  to: string;
  totalDays: number;
  progressDays: number;
  phase: "moving" | "blocked" | "arrived";
  pause?: string;
};

let journey: Journey | null = null;
let currentSite = "huaishuo";
let campArrived = false;

export function resetTravel(site = "huaishuo"): void {
  journey = null;
  currentSite = site;
  campArrived = false;
}

export function getCurrentSite(): string {
  return journey?.to && journey.phase === "arrived" ? journey.to : currentSite;
}

export function getJourney(): Journey | null {
  return journey;
}

export function restoreJourney(snapshot: Journey | null, site: string, camp: boolean): void {
  journey = snapshot;
  currentSite = site;
  campArrived = camp;
}

export function hasArrivedCamp(): boolean {
  return campArrived;
}

/** 从当前地点出发；没有直路时返回 null，不扣日。 */
export function beginTravel(to: string): { journey: Journey; route: MapRoute } | null {
  if (journey && journey.phase !== "arrived") {
    return null;
  }
  const route = road(currentSite, to);
  if (!route) {
    return null;
  }
  journey = {
    id: `trip-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`,
    from: currentSite,
    to,
    totalDays: route.days,
    progressDays: 0,
    phase: "moving",
  };
  return { journey, route };
}

/** 走一天或数天；只累计实际路程，最多走到终点。 */
export function advanceTravel(days: number): Journey | null {
  if (!journey || journey.phase === "blocked") {
    return journey;
  }
  const remain = journey.totalDays - journey.progressDays;
  const walk = Math.max(0, Math.min(Math.floor(days), remain));
  if (walk > 0) {
    advanceDays(walk);
    journey.progressDays += walk;
  }
  if (journey.progressDays >= journey.totalDays) {
    journey.phase = "arrived";
    currentSite = journey.to;
    if (journey.to === "camp") {
      campArrived = true;
    }
  }
  return journey;
}

/** 途中受阻：保留进度，等待或改道由调用方决定。 */
export function blockJourney(reason: string): void {
  if (journey && journey.phase === "moving") {
    journey.phase = "blocked";
    journey.pause = reason;
  }
}

export function resumeJourney(): void {
  if (journey?.phase === "blocked") {
    journey.phase = "moving";
    journey.pause = undefined;
  }
}

/** 行程结束后收进位置：抵达才改所在地。 */
export function finishJourney(): string {
  if (journey?.phase === "arrived") {
    currentSite = journey.to;
  }
  return currentSite;
}

/** 剧情里的“已到某地”标记：只写位置，不补走路。 */
export function arriveAt(site: string): void {
  currentSite = site;
  journey = null;
}

export function travelSummary(j: Journey): string {
  return `${siteName(j.from)} → ${siteName(j.to)}：已走 ${j.progressDays} / ${j.totalDays} 日`;
}

export { getDay };
