<script lang="ts">
  import { pressFeedback } from "../press";
  import { onMount } from "svelte";
  import { overdue } from "../../journal";
  import { game } from "../../state.svelte";
  import { formatDay } from "../../time";
  import { profile } from "../book/state.svelte";
  import CombatPanel from "../combat/CombatPanel.svelte";
  import EndCard from "./EndCard.svelte";
  import { bar, pickChoice, toggleChoicesCollapsed } from "./state.svelte";

  // 选项区是固定底栏：把它的真实高度写进 CSS 变量，
  // 正文底部留白跟着变，选项再多也能把最后一段滚到栏上方。
  let footer: HTMLElement | undefined = $state();

  function syncChoicesHeight(): void {
    const h = bar.collapsed ? 0 : footer?.offsetHeight ?? 0;
    document.documentElement.style.setProperty("--choices-h", `${h}px`);
  }

  onMount(() => {
    syncChoicesHeight();
    if (!footer) { return; }
    const observer = new ResizeObserver(syncChoicesHeight);
    observer.observe(footer);
    return () => observer.disconnect();
  });

  // 收起/展开时立即重算正文底部留白。
  $effect(() => {
    bar.collapsed;
    syncChoicesHeight();
  });
</script>

{#if bar.collapsed}
  <button class="choices-restore" onclick={toggleChoicesCollapsed} aria-expanded="false">展开选项</button>
{/if}

<footer
  bind:this={footer}
  class="choices"
  class:end={bar.mode === "end"}
  class:combat-actions={bar.mode === "combat"}
  class:collapsed={bar.collapsed}
  id="choices"
  aria-hidden={bar.collapsed ? "true" : "false"}
>
  {#if !bar.collapsed}
    <button class="choices-fold" onclick={toggleChoicesCollapsed} aria-expanded="true">收起选项</button>
  {/if}
  {#if bar.mode === "end" && bar.end}
    <EndCard card={bar.end} />
  {:else if bar.mode === "combat"}
    <CombatPanel />
  {:else}
    {#if profile.prefs.deadline}
      {#each game.journal.matters.filter(m => !m.outcome) as m (m.topic)}
        {#if m.due !== undefined}<small>{m.topic} · {formatDay(m.due)}晨前{m.criterion} {
              overdue(m) ? "已过约期" : ""
            }</small>{/if}
      {/each}
    {/if}
    {#key bar.key}
      {#each bar.choices as c (c.id)}
        <button
          class="choice"
          class:been={!!c.been}
          class:pressed={bar.pressed === c.id}
          disabled={bar.locked || !!c.reason}
          title={c.been ? "已去过" : undefined}
          aria-label={c.been ? `${c.text}（已去过）` : c.text}
          onclick={(e) => {
            pressFeedback(e.currentTarget);
            pickChoice(c.id, c.text);
          }}
        >
          <span>{c.text}</span>{#if c.chapter}<small class="chapter-tag">{c.chapter}</small>{/if}
          {#if c.ways || c.costDays}<small>{c.ways}{c.ways && c.costDays ? " · " : ""}{
              c.costDays ? `${c.costDays} 日` : ""
            }</small>{/if}
        </button>
      {/each}
    {/key}
  {/if}
</footer>
