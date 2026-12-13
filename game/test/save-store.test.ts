import { describe, expect, it } from "vitest";
import { createSaveStore, memoryKV, type SaveData, slotKey, validateSave } from "../src/save-store";

function makeSave(overrides: Partial<SaveData> = {}): SaveData {
  return {
    schemaVersion: 2,
    contentVersion: "test",
    runId: "run-1",
    mode: "normal",
    seq: 1,
    savedAt: 100,
    day: 2,
    place: "怀朔",
    scene: "雪夜",
    ink: "{\"x\":1}",
    ended: false,
    dead: false,
    skills: [],
    inventory: [],
    money: { qian: 10, bo: 0, renqing: 0 },
    equipped: { weapon: "dao", armor: "布衣" },
    pending: null,
    ...overrides,
  };
}

describe("版本化存档", () => {
  it("写入后读回同一份快照", () => {
    const kv = memoryKV();
    const store = createSaveStore(kv);
    expect(store.writeSlot("manual1", makeSave()).ok).toBe(true);
    const read = store.readSlot("manual1");
    expect(read.status).toBe("ok");
    if (read.status === "ok") {
      expect(read.data.day).toBe(2);
    }
  });

  it("损坏档报损坏且不覆盖原值", () => {
    const kv = memoryKV({ [slotKey("manual1")]: "{broken" });
    const store = createSaveStore(kv);
    expect(store.readSlot("manual1").status).toBe("corrupt");
    expect(kv.getItem(slotKey("manual1"))).toBe("{broken");
  });

  it("写入失败时保留上一次有效版本", () => {
    const kv = memoryKV();
    const store = createSaveStore(kv);
    store.writeSlot("manual1", makeSave({ day: 1 }));
    const before = kv.getItem(slotKey("manual1"));
    const failing = {
      ...kv,
      setItem: () => {
        throw new Error("quota");
      },
    };
    const badStore = createSaveStore(failing);
    expect(badStore.writeSlot("manual1", makeSave({ day: 9 })).ok).toBe(false);
    expect(kv.getItem(slotKey("manual1"))).toBe(before);
  });

  it("v1 旧档迁移到自动档并保留备份", () => {
    const v1 = JSON.stringify({ v: 1, ink: "{\"y\":2}", ended: false, skills: ["hengzhan"] });
    const kv = memoryKV({ "duantianlu.save.v1": v1 });
    const store = createSaveStore(kv);
    expect(store.migrateV1("content-1").status).toBe("migrated");
    const read = store.readSlot("auto");
    expect(read.status).toBe("ok");
    if (read.status === "ok") {
      expect(read.data.legacy).toBe(true);
      expect(read.data.skills).toEqual(["hengzhan"]);
    }
    expect(kv.getItem("duantianlu.save.v1.backup")).toBe(v1);
  });

  it("损坏的 v1 不迁移也不覆盖", () => {
    const kv = memoryKV({ "duantianlu.save.v1": "not-json" });
    const store = createSaveStore(kv);
    expect(store.migrateV1("c").status).toBe("failed");
    expect(kv.getItem("duantianlu.save.v1")).toBe("not-json");
    expect(kv.getItem(slotKey("auto"))).toBeNull();
  });

  it("死亡档不可续，latest 跳过", () => {
    const kv = memoryKV();
    const store = createSaveStore(kv);
    store.writeSlot("auto", makeSave({ dead: true, savedAt: 200 }));
    store.writeSlot("manual1", makeSave({ dead: false, savedAt: 100 }));
    expect(store.latestResumable()?.id).toBe("manual1");
  });

  it("未知结构的档判损坏", () => {
    expect(validateSave(JSON.stringify({ v: 1, ink: "x" })).status).toBe("corrupt");
  });
});
