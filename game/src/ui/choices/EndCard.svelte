<script lang="ts">
  import { comparison } from "../../guidance";
  import { game } from "../../state.svelte";
  import { qual } from "../format";
  import { startSetup } from "../opening/setup";
  import { backToCover } from "../session";
  import type { EndCard } from "./state.svelte";

  let { card }: { card: EndCard } = $props();
</script>

<div class="endcard">
  <div class="ec-eyebrow">六镇卷 · 完</div>
  <p class="ec-line">此行去向 · 你选择了「{card.route}」。</p>
  <div class="ec-attrs">
    {#each card.attrs as [name, v]}
      <div class="sheet-row"><span>{name}</span><b>{qual(v)}</b></div>
    {/each}
  </div>
  {#if card.echoIron}<p class="ec-hint">墙根的铁柱，究竟守着什么？</p>{/if}
  {#if card.unlockedNow}
    <p class="ec-hint ec-unlock">周目记忆：你多记住了一个问题。下次开局，它可能被问到。</p>
  {/if}
  {#each comparison(game.journal) as line (line)}<p class="ec-hint">{line}</p>{/each}
  {#if game.journal.matters.some(m => !m.outcome)}<p class="ec-hint">驿外的路上，可还有人在等一封信？</p>{/if}
  <p class="ec-hint">已记录结局 {card.endings} · 成就 {card.achievements}</p>
  <div class="ec-actions">
    <button class="btn primary" id="btnRestart" onclick={() => startSetup()}>重新开始</button>
    <button class="btn" id="btnToCover" onclick={backToCover}>回到封面</button>
  </div>
</div>
