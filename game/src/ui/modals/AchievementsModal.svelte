<script lang="ts">
  import { ACHIEVEMENTS, ENDINGS } from "../../data/achievements";
  import { achievements, closeAchievements } from "./state.svelte";

  const meta = $derived(achievements.meta);
</script>

<div class="modal" class:on={achievements.open} id="sheetModal" aria-hidden={achievements.open ? "false" : "true"}>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="modal-bg" id="sheetBg" onclick={closeAchievements}></div>
  <div class="modal-card sheet-card" role="dialog" aria-modal="true" aria-label="结局与成就">
    <button class="modal-x" id="sheetClose" aria-label="关闭" onclick={closeAchievements}>×</button>
    <h3 class="pm-name" id="sheetTitle">结局与成就</h3>
    <div class="sheet-body" id="sheetBody">
      {#if meta}
        <div class="sheet-sec">
          <div class="sheet-h">结局</div>
          {#each ENDINGS as e (e.id)}
            {@const got = meta.endings.includes(e.id)}
            <div class="ach-row" class:got>
              <div class="ach-head">
                <span>{got ? e.name : "？？？"}</span><em>{got ? "已达成" : e.implemented ? "未达成" : "未实装"}</em>
              </div>
              {#if got}<p>{e.desc}</p>
                <p class="ach-reward">奖励：{e.rewards.join("；")}</p>{/if}
            </div>
          {/each}
        </div>
        <div class="sheet-sec">
          <div class="sheet-h">成就</div>
          {#each ACHIEVEMENTS as a (a.id)}
            {@const got = meta.achievements.includes(a.id)}
            <div class="ach-row" class:got>
              <div class="ach-head"><span>{got ? a.name : "？？？"}</span><em>{got ? "已达成" : "未达成"}</em></div>
              {#if got}<p>{a.desc}</p>{/if}
            </div>
          {/each}
        </div>
        <p class="sheet-note">结局奖励写在每一条下面；达成后，下一次开局会多一个问题。</p>
      {/if}
    </div>
  </div>
</div>
