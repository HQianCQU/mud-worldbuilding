<script lang="ts">
  import { overdue } from "../../journal";
  import { game } from "../../state.svelte";
  import { formatDay } from "../../time";
  import { profile } from "../book/state.svelte";
  import CombatPanel from "../combat/CombatPanel.svelte";
  import EndCard from "./EndCard.svelte";
  import { bar, pickChoice } from "./state.svelte";
</script>

<footer class="choices" class:end={bar.mode === "end"} class:combat-actions={bar.mode === "combat"} id="choices">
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
        <button class="choice" disabled={bar.locked || !!c.reason} onclick={() => pickChoice(c.id, c.text)}>
          <span>{c.text}</span>{#if c.ways}<small>{c.ways}</small>{/if}
        </button>
      {/each}
    {/key}
  {/if}
</footer>
