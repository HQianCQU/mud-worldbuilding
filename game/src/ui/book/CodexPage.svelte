<script lang="ts">
  import { CODEX_NOTES, CODEX_PERSONS, CODEX_TEXT, CODEX_TITLE, CODEX_TRANS } from "../../data/codex";
  import { game } from "../../state.svelte";
  import { openScrapCard } from "../modals/state.svelte";
  import { book } from "./state.svelte";

  const hasRubbing = $derived(game.inventory.some(i => i.id === "rubbing"));

  function showPerson(name: string): void {
    const p = CODEX_PERSONS[name];
    if (p) { openScrapCard(name, p.meta, p.body, p.tag); }
  }
</script>

{#if !hasRubbing}
  <div class="book-empty">你还没有可读的抄本。<br /><span>在墙根拓下那行字之后，这里会有东西。</span></div>
{:else}
  <div class="codex-head">
    <div class="codex-title">{CODEX_TITLE}</div>
    <button class="mini" id="codexTransBtn" onclick={() => (book.showTrans = !book.showTrans)}>
      {book.showTrans ? "收起今译" : "今译"}
    </button>
  </div>
  <div class="codex-wrap">
    <div class="codex-doc">
      <div class="codex-vtext">
        {#each CODEX_TEXT as line, i (i)}<p>{line}</p>{/each}
      </div>
    </div>
    <div class="codex-side">
      {#if book.showTrans}
        <div class="codex-trans">
          <h5>今译 · 白话</h5>
          {#each CODEX_TRANS as line, i (i)}<p><span class="n">{i + 1}</span>{line}</p>{/each}
        </div>
      {/if}
      <div class="codex-notes">
        {#each CODEX_NOTES as n, i (i)}
          <div class="codex-note {n.hand}">
            <button class="who" data-card={n.person} onclick={() => showPerson(n.person)}>{n.who}</button>
            <p>{n.text}</p>
          </div>
        {/each}
      </div>
    </div>
  </div>
{/if}
