import type { Journal } from "./journal";
/**
 * 版本化存档层：槽位、校验、旧档迁移。
 * 不碰 ink / Svelte，测试里可以注入内存版 KV。
 */

export type KV = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
};

export type SaveMode = "normal" | "ironman";

export type SlotId = "manual1" | "manual2" | "manual3" | "auto" | "checkpoint";

export const SLOT_IDS: SlotId[] = ["manual1", "manual2", "manual3", "auto", "checkpoint"];

export const SLOT_LABELS: Record<SlotId, string> = {
  manual1: "手动一",
  manual2: "手动二",
  manual3: "手动三",
  auto: "自动档",
  checkpoint: "章首检查点",
};

export const SAVE_SCHEMA = 2;

export type SaveData = {
  schemaVersion: number;
  /** 剧本内容版本，用来判断旧档是否还兼容。 */
  contentVersion: string;
  runId: string;
  mode: SaveMode;
  /** 本局第几次保存，用于多标签页比较。 */
  seq: number;
  savedAt: number;
  day: number;
  place: string;
  scene: string;
  ink: string;
  ended: boolean;
  dead: boolean;
  skills: string[];
  inventory: { id: string; count: number }[];
  money: { qian: number; bo: number; renqing: number };
  equipped: { weapon: string; armor: string; trinket?: string; charm?: string };
  originId: string;
  questionIds: string[];
  chapterQuestionIds: string[];
  settledEvents: string[];
  rngState: number;
  site: string;
  room: string;
  campArrived: boolean;
  visited: string[];
  journey: unknown;
  recent: string[];
  journal?: Journal;
  pending: unknown;
  legacy?: boolean;
};

export type SlotRead =
  | { status: "ok"; data: SaveData; raw: string }
  | { status: "empty" }
  | { status: "corrupt"; raw: string; reason: string };

export type SlotInfo = {
  id: SlotId;
  label: string;
  read: SlotRead;
};

const PREFIX = "duantianlu.save.v2.";
const V1_KEY = "duantianlu.save.v1";
const V1_BACKUP_KEY = "duantianlu.save.v1.backup";

export function slotKey(id: SlotId): string {
  return `${PREFIX}${id}`;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** 只校验结构，不校验内容是否合理；宁可报损坏，也不静默当空档。 */
export function validateSave(raw: string): SlotRead {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: "corrupt", raw, reason: "不是合法 JSON" };
  }
  if (!isRecord(parsed)) {
    return { status: "corrupt", raw, reason: "顶层不是对象" };
  }
  if (parsed.schemaVersion !== SAVE_SCHEMA) {
    return { status: "corrupt", raw, reason: `版本不是 ${SAVE_SCHEMA}` };
  }
  if (typeof parsed.ink !== "string" || !parsed.ink) {
    return { status: "corrupt", raw, reason: "缺少剧本快照" };
  }
  const mode = parsed.mode === "ironman" ? "ironman" : "normal";
  const data: SaveData = {
    schemaVersion: SAVE_SCHEMA,
    contentVersion: String(parsed.contentVersion ?? ""),
    runId: String(parsed.runId ?? ""),
    mode,
    seq: Number(parsed.seq) || 0,
    savedAt: Number(parsed.savedAt) || 0,
    day: Number(parsed.day) || 0,
    place: String(parsed.place ?? ""),
    scene: String(parsed.scene ?? ""),
    ink: parsed.ink,
    ended: !!parsed.ended,
    dead: !!parsed.dead,
    skills: Array.isArray(parsed.skills) ? (parsed.skills as string[]) : [],
    inventory: Array.isArray(parsed.inventory) ? (parsed.inventory as SaveData["inventory"]) : [],
    money: isRecord(parsed.money) ? (parsed.money as SaveData["money"]) : { qian: 0, bo: 0, renqing: 0 },
    equipped: isRecord(parsed.equipped) ? (parsed.equipped as SaveData["equipped"]) : { weapon: "dao", armor: "布衣" },
    originId: String(parsed.originId ?? ""),
    questionIds: Array.isArray(parsed.questionIds) ? (parsed.questionIds as string[]) : [],
    chapterQuestionIds: Array.isArray(parsed.chapterQuestionIds) ? (parsed.chapterQuestionIds as string[]) : [],
    settledEvents: Array.isArray(parsed.settledEvents) ? (parsed.settledEvents as string[]) : [],
    rngState: Number(parsed.rngState) || 0,
    site: String(parsed.site ?? ""),
    room: String(parsed.room ?? ""),
    campArrived: !!parsed.campArrived,
    visited: Array.isArray(parsed.visited) ? (parsed.visited as string[]) : [],
    journey: parsed.journey ?? null,
    recent: Array.isArray(parsed.recent) ? (parsed.recent as string[]) : [],
    journal: parsed.journal as Journal | undefined,
    pending: parsed.pending ?? null,
    legacy: !!parsed.legacy,
  };
  return { status: "ok", data, raw };
}

export function createSaveStore(kv: KV) {
  function readSlot(id: SlotId): SlotRead {
    const raw = kv.getItem(slotKey(id));
    if (raw === null) {
      return { status: "empty" };
    }
    return validateSave(raw);
  }

  /** 写一个槽位。写失败时不改动旧值（同一 key，setItem 失败即保留原值）。 */
  function writeSlot(id: SlotId, data: SaveData): { ok: boolean; error?: string } {
    try {
      kv.setItem(slotKey(id), JSON.stringify(data));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  }

  function list(): SlotInfo[] {
    return SLOT_IDS.map(id => ({ id, label: SLOT_LABELS[id], read: readSlot(id) }));
  }

  /** 可续的最新槽位：跳过死亡档，优先最近保存。 */
  function latestResumable(): { id: SlotId; data: SaveData } | null {
    let best: { id: SlotId; data: SaveData } | null = null;
    for (const id of SLOT_IDS) {
      const read = readSlot(id);
      if (read.status !== "ok" || read.data.dead) {
        continue;
      }
      if (!best || read.data.savedAt > best.data.savedAt) {
        best = { id, data: read.data };
      }
    }
    return best;
  }

  /**
   * 从 v1 单档迁移到 v2 自动档。
   * 先备份旧值，再写新槽并重读校验；任一步失败都不动旧档。
   */
  function migrateV1(contentVersion: string): { status: "none" | "migrated" | "kept" | "failed"; reason?: string } {
    const raw = kv.getItem(V1_KEY);
    if (raw === null) {
      return { status: "none" };
    }
    // 已有 v2 自动档就不重复迁移。
    if (kv.getItem(slotKey("auto")) !== null) {
      return { status: "kept" };
    }
    let old: Record<string, unknown>;
    try {
      const parsed = JSON.parse(raw);
      if (!isRecord(parsed) || typeof parsed.ink !== "string") {
        return { status: "failed", reason: "旧档结构不完整" };
      }
      old = parsed;
    } catch {
      return { status: "failed", reason: "旧档不是合法 JSON" };
    }

    if (kv.getItem(V1_BACKUP_KEY) === null) {
      try {
        kv.setItem(V1_BACKUP_KEY, raw);
      } catch {
        return { status: "failed", reason: "备份写入失败" };
      }
    }

    const ink = old.ink as string;
    const data: SaveData = {
      schemaVersion: SAVE_SCHEMA,
      contentVersion,
      runId: `legacy-${Date.now()}`,
      mode: "normal",
      seq: 0,
      savedAt: Date.now(),
      day: 0,
      place: "",
      scene: "",
      ink,
      ended: !!old.ended,
      dead: false,
      skills: Array.isArray(old.skills) ? (old.skills as string[]) : [],
      inventory: Array.isArray(old.inventory) ? (old.inventory as SaveData["inventory"]) : [],
      money: isRecord(old.money) ? (old.money as SaveData["money"]) : { qian: 0, bo: 0, renqing: 0 },
      equipped: isRecord(old.equipped) ? (old.equipped as SaveData["equipped"]) : { weapon: "dao", armor: "布衣" },
      originId: "",
      questionIds: [],
      chapterQuestionIds: [],
      settledEvents: [],
      rngState: 0,
      site: "",
      room: "",
      campArrived: false,
      visited: [],
      journey: null,
      recent: [],
      pending: old.pending ?? null,
      legacy: true,
    };

    const written = writeSlot("auto", data);
    if (!written.ok) {
      return { status: "failed", reason: written.error };
    }
    const check = readSlot("auto");
    if (check.status !== "ok") {
      return { status: "failed", reason: "写入后重读校验失败" };
    }
    return { status: "migrated" };
  }

  return { readSlot, writeSlot, list, latestResumable, migrateV1 };
}

export type SaveStore = ReturnType<typeof createSaveStore>;

/** 测试与浏览器共用的内存 KV。 */
export function memoryKV(initial: Record<string, string> = {}): KV & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem: key => (data.has(key) ? (data.get(key) as string) : null),
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: key => {
      data.delete(key);
    },
    key: index => [...data.keys()][index] ?? null,
    get length() {
      return data.size;
    },
  };
}
