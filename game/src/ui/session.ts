import { applySave, listSlots, migrateLegacy, readSlot, writeSlot } from "../save";
import type { SlotId } from "../save-store";
import { game } from "../state.svelte";
import { compileStory, CONTENT_VERSION, next, recoverLegacyWolfFight, resumePending } from "../story";
import { resetTravel } from "../travel";
import { clearChoices } from "./choices/state.svelte";
import { combatHud, resetCombat } from "./combat/state.svelte";
import { clearLog, pushSystem, replayRecent } from "./log/state.svelte";
import { hideCover, showCover } from "./opening/state.svelte";
import { setPlace, toast } from "./page.svelte";
import { renderStatus, resetStatsBaseline } from "./status/state.svelte";

// 一局的开始与结束：重新编译剧本、槽位存读档、铁人模式与死亡

export function initSaves(): void {
  const result = migrateLegacy();
  if (result.status === "migrated") {
    console.info("[save] 已把旧档迁移到自动档");
  } else if (result.status === "failed") {
    console.warn("[save] 旧档迁移失败，保留原档：", result.reason);
  }
}

/** 编译新剧本，清掉战斗、行记和选项。开新局和读档前都要走一遍。 */
export function freshStory(): void {
  compileStory();
  resetTravel();
  resetCombat();
  clearLog();
  clearChoices();
  resetStatsBaseline();
}

export function saveToSlot(slot: SlotId): boolean {
  if (!game.story) {
    toast("还没有开始这一局");
    return false;
  }
  if (game.mode === "ironman" && slot !== "auto") {
    toast("铁人模式只有自动档");
    return false;
  }
  const result = writeSlot(slot);
  toast(result.ok ? "已存档" : "保存失败，上次存档保留");
  return result.ok;
}

/** 自动档：停在稳定点时静默写入。 */
export function autoSave(): void {
  if (!game.story) {
    return;
  }
  const result = writeSlot("auto");
  if (!result.ok) {
    toast("自动保存失败，旧档保留");
    return;
  }
  if (game.ended) {
    const snapshot = readSlot("auto");
    if (snapshot.status === "ok") {
      try {
        localStorage.setItem("duantianlu.six-towns.v1." + game.runId, JSON.stringify(snapshot.data));
      } catch {
        toast("续卷快照写入失败，仍可读自动档");
      }
    }
  }
}

/** 章首检查点；铁人模式不写检查点，避免回滚。 */
export function checkpoint(label: string): void {
  game.scene = label;
  if (!game.story || game.mode === "ironman") {
    return;
  }
  writeSlot("checkpoint");
}

export function loadSlot(slot: SlotId): boolean {
  const read = readSlot(slot);
  if (read.status === "empty") {
    toast("这个槽位是空的");
    return false;
  }
  if (read.status === "corrupt") {
    toast("存档损坏，原档未覆盖");
    return false;
  }
  if (read.data.dead) {
    toast("铁人已终，本局不可续");
    return false;
  }
  try {
    if (read.data.contentVersion && read.data.contentVersion !== CONTENT_VERSION) {
      console.warn("[save] 存档来自其他剧本版本，按兼容模式读取");
    }
    hideCover();
    freshStory();
    applySave(read.data);
    setPlace(read.data.scene || read.data.place);
    resetStatsBaseline();
    clearLog();
    replayRecent();
    pushSystem("（读取存档 · 可在册中展开年表，回顾前情。）");
    if (recoverLegacyWolfFight() || resumePending()) {
      renderStatus();
      toast("已读档");
      return true;
    }
    next();
    toast("已读档");
    return true;
  } catch (e) {
    toast("读档失败，原档保留");
    console.error(e);
    return false;
  }
}

/** 继续最近一个可续存档。 */
export function loadLatest(): void {
  const latest = listSlots()
    .filter(s => s.read.status === "ok" && !s.read.data.dead)
    .sort((a, b) => {
      const at = a.read.status === "ok" ? a.read.data.savedAt : 0;
      const bt = b.read.status === "ok" ? b.read.data.savedAt : 0;
      return bt - at;
    })[0];
  if (!latest) {
    toast("没有可续的存档");
    return;
  }
  loadSlot(latest.id);
}

export function backToCover(): void {
  game.story = null;
  clearLog();
  clearChoices();
  combatHud(null);
  showCover();
}

/** 战斗倒下：铁人写终止标记并关档；普通模式可读档回到倒下前。 */
export function handleDeath(): void {
  game.dead = true;
  if (game.mode === "ironman") {
    const result = writeSlot("auto");
    toast(result.ok ? "铁人已死，本局不可续" : "死亡记录写入失败");
  } else {
    toast("你倒下了，可读档回到倒下前");
  }
  backToCover();
}
