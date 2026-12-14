<script lang="ts">
  import { pressThen } from "../press";
  import { setup } from "./state.svelte";
</script>

<section class="setup" class:off={!setup.visible} id="setup">
  <div class="setup-inner">
    <div class="setup-progress" id="setupProgress">{setup.progress}</div>
    <div class="setup-text" id="setupText">
      {#if setup.intro}
        <p>北魏正光四年（523），北方六镇连年饥荒。朝廷迁都洛阳已三十年，镇民仍是军户，世代当兵，不能改行。</p>
        <p>西边的粮车误了日子，军府发下来的粟里掺了沙。烽火若起，邻镇便要出兵，可谁家的马还有力气跑过这场雪？</p>
        <p>雪下到第三天。你十六岁，在怀朔镇第三烽燧上守夜。脚下的冻土里，忽然传来了叩门声。</p><details>
          <summary>
            再听一段北边旧事
          </summary>从沃野到怀荒，六镇横列北境，原为防备柔然。昔日戍边是荣身之路，如今军户子弟连另谋生路都难。
        </details>
      {:else if setup.question}
        <p class="setup-q">{setup.question}</p>
      {/if}
    </div>
    <div class="setup-feedback" class:on={setup.feedbackOn} id="setupFeedback">{setup.feedback}</div>
    <div class="setup-choices" id="setupChoices">
      {#key setup.optionsKey}
        {#each setup.options as o, i (i)}
          <button
            class="choice"
            onclick={(e) => {
              pressThen(e.currentTarget, o.pick);
            }}
          >
            <span>{o.label}</span>{#if o.hint}<small>{o.hint}</small>{/if}
          </button>
        {/each}
      {/key}
    </div>
  </div>
</section>
