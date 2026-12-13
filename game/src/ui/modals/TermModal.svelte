<script lang="ts">
  import { closeTerm, term } from "./state.svelte";
</script>

<div class="modal" class:on={term.open} id="termModal" aria-hidden={term.open ? "false" : "true"}>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="modal-bg" id="termBg" onclick={closeTerm}></div>
  <div class="modal-card" role="dialog" aria-modal="true" aria-label="名词说明">
    <button class="modal-x" id="termClose" aria-label="关闭" onclick={closeTerm}>×</button>
    <span class="pm-tag" id="termTag">{term.tag}</span>
    <h3 class="pm-name" id="termName">{term.name}</h3>
    <p class="pm-desc" id="termDesc">{term.desc}</p>
  </div>
</div>
