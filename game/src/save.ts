import { now } from "./clock";
import { newJournal } from "./journal";
import { getRngState, setRngState } from "./random";
import { createSaveStore, type SaveData, type SlotId, type SlotInfo } from "./save-store";
import { game, inkChanged } from "./state.svelte";
import { CONTENT_VERSION, getPending, restorePending, syncTimeToInk } from "./story";
import { getDay, setDay } from "./time";
import {
  getCurrentRoom,
  getCurrentSite,
  getJourney,
  getVisited,
  hasArrivedCamp,
  type Journey,
  restoreJourney,
} from "./travel";

const store = createSaveStore(localStorage);

export function listSlots(): SlotInfo[] {
  return store.list();
}

export function readSlot(id: SlotId) {
  return store.readSlot(id);
}

export function latestResumable(): { id: SlotId; data: SaveData } | null {
  return store.latestResumable();
}

export function hasSave(): boolean {
  return store.latestResumable() !== null;
}

/** 把当前这一局打包成快照；没有剧本时返回 null。 */
export function buildSave(): SaveData | null {
  const story = game.story;
  if (!story) {
    return null;
  }
  game.seq += 1;
  return {
    schemaVersion: 2,
    contentVersion: CONTENT_VERSION,
    runId: game.runId || `run-${Date.now().toString(36)}`,
    mode: game.mode,
    seq: game.seq,
    savedAt: now(),
    day: getDay(),
    place: String(story.variablesState["place"] ?? ""),
    scene: game.scene,
    ink: story.state.ToJson(),
    ended: game.ended,
    dead: game.dead,
    skills: [...game.skills],
    inventory: game.inventory.map(i => ({ ...i })),
    money: { ...game.money },
    equipped: { ...game.equipped },
    originId: game.originId,
    questionIds: [...game.questionIds],
    chapterQuestionIds: [...game.chapterQuestionIds],
    settledEvents: [...game.settledEvents],
    rngState: getRngState(),
    site: getCurrentSite(),
    room: getCurrentRoom(),
    campArrived: hasArrivedCamp(),
    visited: getVisited(),
    journey: getJourney(),
    recent: [...game.recent],
    journal: JSON.parse(JSON.stringify(game.journal)),
    pending: getPending(),
  };
}

export function writeSlot(id: SlotId): { ok: boolean; error?: string } {
  const data = buildSave();
  if (!data) {
    return { ok: false, error: "没有进行中的剧本" };
  }
  return store.writeSlot(id, data);
}

export function migrateLegacy(): ReturnType<typeof store.migrateV1> {
  return store.migrateV1(CONTENT_VERSION);
}

/** 把快照装回刚编译好的剧本和本局状态。 */
export function applySave(data: SaveData): void {
  game.story.state.LoadJson(data.ink);
  inkChanged();
  game.ended = !!data.ended;
  game.dead = !!data.dead;
  game.mode = data.mode === "ironman" ? "ironman" : "normal";
  game.runId = data.runId;
  game.journal = { ...newJournal(), ...data.journal };
  game.scene = data.scene;
  game.seq = data.seq;
  game.skills = Array.isArray(data.skills) ? data.skills : [];
  game.inventory = Array.isArray(data.inventory) ? data.inventory : [];
  game.money = data.money ?? { qian: 0, bo: 0, renqing: 0 };
  const eq = data.equipped ?? { weapon: "dao", armor: "布衣" };
  game.equipped = {
    weapon: (eq.weapon as typeof game.equipped.weapon) ?? "dao",
    armor: eq.armor ?? "布衣",
    trinket: eq.trinket ?? "",
    charm: eq.charm ?? "",
  };
  game.settledEvents = Array.isArray(data.settledEvents) ? [...data.settledEvents] : [];
  game.recent = Array.isArray(data.recent) ? [...data.recent] : [];
  setRngState(Number(data.rngState) || 0);
  restoreJourney(
    (data.journey as Journey | null) ?? null,
    data.site || "huaishuo",
    !!data.campArrived,
    String(data.room ?? ""),
    Array.isArray(data.visited) ? (data.visited as string[]) : [],
  );
  game.originId = String(data.originId ?? "");
  game.questionIds = Array.isArray(data.questionIds) ? [...data.questionIds] : [];
  game.chapterQuestionIds = Array.isArray(data.chapterQuestionIds) ? [...data.chapterQuestionIds] : [];
  restorePending(data.pending as Parameters<typeof restorePending>[0]);
  const fallbackDay = Number(game.story.variablesState["day"]) || 0;
  setDay(Number(data.day ?? fallbackDay) || 0);
  syncTimeToInk();
}
