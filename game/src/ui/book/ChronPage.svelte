<script lang="ts">
  import { loadMeta } from "../../meta";
  import { inkVar } from "../../state.svelte";

  // 年表：跨周目的纪年记录 + 本局的未解之事。纪年存在 localStorage，每次打开这页时读一次。

  const chronicle = loadMeta().chronicle;
  const open = $derived([
    inkVar("echo_iron") ? "墙根下那三根铁柱的来历。" : "",
    inkVar("echo_old") ? "老卒数到七之后，墙里还有什么。" : "",
  ].filter(Boolean));
</script>

<div class="sheet-sec">
  <div class="sheet-h">纪年</div>
  {#each chronicle as line, i (i)}
    <div class="chron-row">{line}</div>
  {:else}
    <p class="book-empty">还什么都没有发生。</p>
  {/each}
</div>
<div class="sheet-sec">
  <div class="sheet-h">未解之事</div>
  {#each open as t (t)}
    <div class="chron-row dim">{t}<span>此物未竟</span></div>
  {:else}
    <p class="book-empty">没有。</p>
  {/each}
</div>
