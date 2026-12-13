<script lang="ts">
  import { profile } from "../book/state.svelte";
  import { openTerm } from "../modals/state.svelte";
  import { log, track } from "./state.svelte";

  /** 金色词用回车或空格也能打开解释。 */
  function termKey(e: KeyboardEvent, term: string): void {
    if (e.key !== "Enter" && e.key !== " ") { return; }
    e.preventDefault();
    openTerm(term);
  }
</script>

<main id="story" class="story" aria-live="polite">
  {#each log.entries as e (e.id)}
    <p class={e.cls} {@attach track(e.id)}>
      {#each e.parts as part}{#if part.term}<span
            class="term"
            style:border-bottom={profile.prefs.underline ? undefined : "none"}
            role="button"
            tabindex="0"
            onclick={() => openTerm(part.text)}
            onkeydown={ev => termKey(ev, part.text)}
          >{part.text}</span>{:else}{part.text}{/if}{/each}
    </p>
  {/each}
</main>
