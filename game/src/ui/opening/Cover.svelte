<script lang="ts">
  import { segments } from "../../data/glossary";
  import { loadMeta } from "../../meta";
  import Guide from "../book/Guide.svelte";
  import { profile } from "../book/state.svelte";
  import { openAchievements } from "../modals/state.svelte";
  import { loadLatest } from "../session";
  import { startSetup } from "./setup";
  import { cover, hideCover } from "./state.svelte";

  function continueGame(): void {
    loadLatest();
  }
</script>

<section class="cover" class:off={!cover.visible} id="cover">
  <div class="cover-inner">
    <div class="cv-eyebrow">文字 MUD · 六镇卷</div>
    <h1 class="cv-title">断天录</h1>
    <div class="cv-sub">523–528 · 怀朔到河北</div>
    <p class="cv-lede">绝地天通之后，人间再无仙路；六镇的刀，正把天下重新劈开。</p>
    <div class="cv-actions">
      <button class="btn primary" id="btnStart" onclick={() => startSetup()}>开始新局</button>
      <button class="btn" id="btnContinue" style:display={cover.hasSave ? undefined : "none"} onclick={continueGame}>
        继续上次
      </button>
      <button class="btn danger" id="btnIronman" onclick={() => startSetup("ironman")}>铁人模式</button>
      <button class="btn" id="btnCollection" onclick={openAchievements}>结局与成就</button>
    </div>
    <details><summary>玩法与设置</summary><Guide /></details>
    <details>
      <summary>历世年表与已读史注</summary>
      {#if cover.visible}
        {#each profile.archives as a, i (a.run)}
          <details>
            <summary>第 {i + 1} 局 · {a.route}</summary>
            {#each a.lines as line, k (k)}<p>{line}</p>{/each}
          </details>
        {:else}
          {#each loadMeta().chronicle as line, i (i)}<p>{line}</p>{:else}<p>暂无历世记录。</p>{/each}
        {/each}
        {#each segments.filter(s => profile.read.includes(s.id)) as s (s)}<p>
            {s.term} · {s.body}【{s.source}】
          </p>{:else}<p>尚未阅读史注。</p>{/each}
      {/if}
    </details>
    <p class="cv-note">提示：选项会改变你看到的东西；金色词可以点开解释。</p>
    <p class="cv-ver">六镇卷 · 单周目约 1–2 小时 · 建议留出整段时间</p>
    <p class="cv-meta" id="coverMeta">{cover.remembered ? `已记住 ${cover.remembered} 个问题` : ""}</p>
  </div>
</section>
