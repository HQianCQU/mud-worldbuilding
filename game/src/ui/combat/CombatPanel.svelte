<script lang="ts">
  import { pressFeedback, pressThen } from "../press";
  import { panel, selectMenu } from "./state.svelte";

  // 每次出手或换页签，panel.actions 都换成新数组；按钮随之整批重建，和原先每次重画一致
</script>

{#key panel.actions}
  <div class="combat-tabs">
    {#each panel.tabs as t (t.key)}
      <button
        class="combat-tab"
        class:on={t.on}
        onclick={(e) => {
          pressFeedback(e.currentTarget, 150);
          selectMenu(t.key);
        }}
      >
        {t.label}
      </button>
    {/each}
  </div>
  <div class="combat-grid">
    {#each panel.actions as a, i (i)}
      <button
        class="choice move"
        class:skill={a.kind === "skill"}
        class:item={a.kind === "item"}
        disabled={a.disabled}
        onclick={(e) => {
          pressThen(e.currentTarget, a.run);
        }}
      >
        <span>{a.label}</span><small>{a.hint}</small>
      </button>
    {/each}
  </div>
{/key}
