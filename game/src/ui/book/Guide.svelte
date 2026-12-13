<script lang="ts">
  import { defaults, options } from "../../guidance";
  import { persist, profile } from "./state.svelte";
  const keys = Object.keys(options) as (keyof typeof options)[];
</script>
<section class="guide sheet-sec">
  <div class="sheet-h">玩法与提醒</div>
  <p>
    问路、追问、翻册和挑选材料不走日。货郎只收钱，交手时留意体力与气血。舆图点城看路，按「前往」才启程。年表里取关或隐藏都不算解约。
  </p>
  <button
    class="mini"
    onclick={() => {
      profile.prefs = defaults();
      persist();
    }}
  >
    默认
  </button>
  <button
    class="mini"
    onclick={() => {
      profile.prefs = defaults(true);
      persist();
    }}
  >
    精简
  </button>
  {#each keys as key (key)}
    <label><input
        type="checkbox"
        checked={profile.prefs[key]}
        onchange={e => {
          profile.prefs[key] = e.currentTarget.checked;
          persist();
        }}
      />{options[key]}</label>
  {/each}
  <button
    class="mini"
    onclick={() => {
      profile.seenHints = [];
      persist();
    }}
  >
    重置教学
  </button>
</section>
<style>
  .guide {
    line-height: 1.8;
    text-align: left;
  }
  .guide label {
    display: inline-block;
    margin: 0.3em;
    color: var(--paper-dim);
  }
  button {
    margin: 0.4em;
  }
</style>
