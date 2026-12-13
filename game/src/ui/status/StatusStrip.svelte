<script lang="ts">
  import { status } from "./state.svelte";
</script>

<div class="statusstrip" id="status">
  <div class="ss-item">
    <span>血</span><div class="ss-bar"><i id="barHp" style:width={status.hp || undefined}></i></div>
  </div>
  <div class="ss-item">
    <span>息</span><div class="ss-bar qi"><i id="barQi" style:width={status.qi || undefined}></i></div>
  </div>
  <div class="ss-item">
    <span>力</span><div class="ss-bar st"><i id="barSt" style:width={status.st || undefined}></i></div>
  </div>
  <div class="ss-day" id="day">{status.day}</div>
</div>
