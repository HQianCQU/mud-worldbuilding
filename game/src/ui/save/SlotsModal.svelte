<script lang="ts">
  import type { SlotId } from "../../save-store";
  import { game } from "../../state.svelte";
  import { loadSlot, saveToSlot } from "../session";
  import { closeSlots, refreshSlots, slots } from "./state.svelte";

  function pick(id: SlotId): void {
    if (slots.mode === "save") {
      // 保存尝试后收起抽屉，提示不会被压在面板下面。
      const ok = saveToSlot(id);
      refreshSlots();
      closeSlots();
      if (!ok) {
        return;
      }
      return;
    }
    if (loadSlot(id)) {
      closeSlots();
    }
  }

  function isSystem(id: SlotId): boolean {
    return id === "auto" || id === "checkpoint";
  }

  function describe(id: SlotId): { text: string; ok: boolean } {
    const item = slots.items.find(s => s.id === id);
    if (!item || item.read.status === "empty") {
      return { text: "空", ok: false };
    }
    if (item.read.status === "corrupt") {
      return { text: "损坏（原档保留）", ok: false };
    }
    const d = item.read.data;
    const mode = d.mode === "ironman" ? "铁人" : "普通";
    const state = d.dead ? "已死" : `第 ${d.day + 1} 日`;
    return { text: `${state} · ${d.place || "未知地"} · ${mode}`, ok: !d.dead };
  }
</script>

<div class="modal" class:on={slots.open} id="slotsModal" aria-hidden={slots.open ? "false" : "true"}>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="modal-bg" onclick={closeSlots}></div>
  <div class="modal-card" role="dialog" aria-modal="true" aria-label={slots.mode === "save" ? "保存进度" : "读取进度"}>
    <button class="modal-x" aria-label="关闭" onclick={closeSlots}>×</button>
    <h3 class="pm-name">{slots.mode === "save" ? "保存" : "读取"}</h3>
    <p class="sheet-note">
      {slots.mode === "save" ? "普通模式三个手动槽；自动档与检查点由系统写入。" : "损坏的档不会被覆盖；死亡档不可续。"}
    </p>
    <div class="save-list">
      {#each slots.items as item (item.id)}
        {@const info = describe(item.id)}
        {@const disabled = (slots.mode === "save" && isSystem(item.id)) || (slots.mode === "load" && !info.ok)}
        <button class="save-row" data-slot={item.id} disabled={disabled} onclick={() => pick(item.id)}>
          <span class="save-name">{item.label}</span>
          <span class="save-desc">{info.text}</span>
        </button>
      {/each}
    </div>
  </div>
</div>
