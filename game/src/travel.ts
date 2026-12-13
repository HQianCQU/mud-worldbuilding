import { defaultRoom, type MapRoute, road, type RoomExit, roomOf, siteName } from "./data/map";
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
let currentRoom = defaultRoom("huaishuo");
let campArrived = false;
const visited = new Set<string>(["huaishuo"]);

export function resetTravel(site = "huaishuo"): void {
  journey = null;
  currentSite = site;
  currentRoom = defaultRoom(site);
  campArrived = false;
  visited.clear();
  visited.add(site);
}

export function getVisited(): string[] {
  return [...visited];
}

export function getCurrentSite(): string {
  return journey?.to && journey.phase === "arrived" ? journey.to : currentSite;
}

/** 当前房间；走在路上时没有房间。 */
export function getCurrentRoom(): string {
  return journey && journey.phase !== "arrived" ? "" : currentRoom;
}

export function setCurrentRoom(room: string): void {
  if (roomOf(currentSite, room)) {
    currentRoom = room;
  }
}

/** 城内移动：零日，按出口图走。返回是否成功与原因。 */
export function moveRoom(
  exitId: string,
  facts: Record<string, boolean | number> = {},
): { ok: boolean; reason?: string } {
  const room = roomOf(currentSite, currentRoom);
  const exit = room?.exits.find(e => e.id === exitId);
  if (!exit) {
    return { ok: false, reason: "没有这条路" };
  }
  if (exit.requires && !facts[exit.requires]) {
    return { ok: false, reason: "这条路还没发现" };
  }
  currentRoom = exit.target;
  return { ok: true };
}

export function roomExits(): RoomExit[] {
  return roomOf(currentSite, currentRoom)?.exits ?? [];
}

export function getJourney(): Journey | null {
  return journey;
}

export function restoreJourney(
  snapshot: Journey | null,
  site: string,
  camp: boolean,
  room = "",
  seen: string[] = [],
): void {
  journey = snapshot;
  currentSite = site;
  currentRoom = room && roomOf(site, room) ? room : defaultRoom(site);
  campArrived = camp;
  visited.clear();
  for (const s of seen) { visited.add(s); }
  visited.add(site);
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
    currentRoom = defaultRoom(journey.to);
    visited.add(journey.to);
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
  currentRoom = defaultRoom(site);
  visited.add(site);
  journey = null;
}

export function travelSummary(j: Journey): string {
  return `${siteName(j.from)} → ${siteName(j.to)}：已走 ${j.progressDays} / ${j.totalDays} 日`;
}

export { getDay };
