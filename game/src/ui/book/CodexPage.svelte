<script lang="ts">
  import { CODEX_NOTES, CODEX_PERSONS, CODEX_TEXT, CODEX_TITLE, CODEX_TRANS } from "../../data/codex";
  import { YINSHAN } from "../../data/codex";
  import { game, inkVar, num } from "../../state.svelte";
  import { openScrapCard } from "../modals/state.svelte";
  import { autoSave } from "../session";
  import { book } from "./state.svelte";

  const hasRubbing = $derived(game.inventory.some(i => i.id === "rubbing"));

  function showPerson(name: string): void {
    const p = CODEX_PERSONS[name];
    if (p) { openScrapCard(name, p.meta, p.body, p.tag); }
  }
</script>

{#if inkVar("oral")}<p>阿六敦转述祖父所见 · 只见三道刻痕，未曾见梁。</p>{/if}
{#each YINSHAN.slice(0, num("nights")) as piece}
  <section class="codex-note">
    <h4>{piece.source} · {piece.text}</h4>
    <p>{piece.material}</p>
    <label>批注
      <textarea
        maxlength="300"
        value={game.journal.notes[piece.source] ?? ""}
        onchange={e => {
          game.journal.notes[piece.source] = e.currentTarget.value;
          game.journal.notes[piece.source + ".date"] = "自记 · 第" + (num("day") + 1) + "日";
          autoSave();
        }}
      ></textarea>
    </label>
    <small>{game.journal.notes[piece.source + ".date"] ?? ""}</small>
  </section>
{/each}
{#if num("nights") >= 2}<p>对读 · 甲「饭未」　丙「饮未」。两本首字不同。</p>{/if}
{#if !hasRubbing && !num("nights") && !inkVar("oral")}
  <div class="book-empty">你还没有可读的抄本。<br /><span>在墙根拓下那行字之后，这里会有东西。</span></div>
{:else if hasRubbing}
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
