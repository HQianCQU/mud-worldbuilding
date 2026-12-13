<script lang="ts">
  import { setup } from "./state.svelte";
</script>

<section class="setup" class:off={!setup.visible} id="setup">
  <div class="setup-inner">
    <div class="setup-progress" id="setupProgress">{setup.progress}</div>
    <div class="setup-text" id="setupText">
      {#if setup.intro}
        <p>北魏正光四年（523），北方六镇连年饥荒。朝廷迁都洛阳已三十年，镇民仍是军户，世代当兵，不能改行。</p>
        <p>这一年冬天，沃野镇有人杀了镇将。雪下到第三天。</p>
        <p>你十六岁，在怀朔镇第三烽燧上守夜。</p>
      {:else if setup.question}
        <p class="setup-q">{setup.question}</p>
      {/if}
    </div>
    <div class="setup-feedback" class:on={setup.feedbackOn} id="setupFeedback">{setup.feedback}</div>
    <div class="setup-choices" id="setupChoices">
      {#key setup.optionsKey}
        {#each setup.options as o, i (i)}
          <button class="choice" onclick={o.pick}>
            <span>{o.label}</span>{#if o.hint}<small>{o.hint}</small>{/if}
          </button>
        {/each}
      {/key}
    </div>
  </div>
</section>
