<script lang="ts">
  import { readSlot } from "../../save";
  import { formatDay } from "../../time";
  import { openSlots } from "../save/state.svelte";
  import { backToCover } from "../session";
  import Guide from "./Guide.svelte";
  import { closeBook } from "./state.svelte";

  const auto = $derived(readSlot("auto"));
  const autoText = $derived(
    auto.status === "ok" ? `${formatDay(auto.data.day)}有自动存档` : "还没有自动存档",
  );

  function back(): void {
    closeBook();
    backToCover();
  }
</script>

<div class="sheet-sec">
  <div class="sheet-h">存档</div>
  <p class="sheet-note">自动档在稳定点写入；想留一个手动档，就存到槽位里。</p>
  <div class="sys-actions">
    <button class="btn primary" onclick={() => openSlots("save")}>存档</button>
    <button class="btn" onclick={() => openSlots("load")}>读档</button>
  </div>
  <p class="sheet-note">{autoText}</p>
</div>

<Guide />

<div class="sheet-sec">
  <div class="sheet-h">其他</div>
  <button class="btn" onclick={back}>返回封面</button>
</div>
