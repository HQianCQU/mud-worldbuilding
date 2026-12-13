<script lang="ts">
  import { hud } from "./state.svelte";
</script>

<div class="combat" class:on={hud.on} id="combat">
  <span class="c-name" id="cName">{hud.name}</span>
  <div class="c-bar"><i id="cBar" style:width={hud.bar || undefined}></i></div>
  <span class="c-dist" id="cDist">{hud.dist}</span>
</div>
