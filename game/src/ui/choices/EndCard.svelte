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
  <div class="ec-eyebrow">第一章 · 完</div>
  <p class="ec-line">纪年：正光五年春，怀朔。你选择了「{card.route}」。</p>
  <div class="ec-attrs">
    {#each card.attrs as [name, v]}
      <div class="sheet-row"><span>{name}</span><b>{qual(v)}</b></div>
    {/each}
  </div>
  <p class="ec-hint">{card.echoIron ? "未解之事：墙根下那三根铁柱。" : "未解之事：你还没有碰到什么非追不可的东西。"}</p>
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
