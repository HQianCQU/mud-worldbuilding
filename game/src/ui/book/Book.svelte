<script lang="ts">
  import ChronPage from "./ChronPage.svelte";
  import CodexPage from "./CodexPage.svelte";
  import MapPage from "./MapPage.svelte";
  import PeoplePage from "./PeoplePage.svelte";
  import { book, type BookTab, closeBook, switchBookTab } from "./state.svelte";
  import SystemPage from "./SystemPage.svelte";

  // 「册」：舆图、抄本、人物、年表、系统（含玩法与存读档）

  const TABS: [BookTab, string][] = [
    ["map", "舆图"],
    ["codex", "抄本"],
    ["people", "人物"],
    ["chron", "年表"],
    ["system", "系统"],
  ];
</script>

<div class="book" class:on={book.open} id="bookModal" aria-hidden={book.open ? "false" : "true"}>
  <div class="book-panel">
    <div class="book-head">
      <div class="book-tabs">
        {#each TABS as [id, label] (id)}
          <button data-book={id} class:on={book.tab === id} onclick={() => switchBookTab(id)}>{label}</button>
        {/each}
      </div>
      <button class="book-close" id="bookClose" aria-label="关闭" onclick={closeBook}>×</button>
    </div>
    <div class="book-body" id="bookBody">
      {#if book.renderKey > 0}
        {#key book.renderKey}
          {#if book.tab === "map"}
            <MapPage />
          {:else if book.tab === "codex"}
            <CodexPage />
          {:else if book.tab === "people"}
            <PeoplePage />
          {:else if book.tab === "system"}
            <SystemPage />
          {:else}
            <ChronPage />
          {/if}
        {/key}
      {/if}
    </div>
  </div>
</div>
