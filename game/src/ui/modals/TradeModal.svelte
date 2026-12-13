<script lang="ts">
  import { ITEMS, TRADE_GOODS } from "../../data/items";
  import { game } from "../../state.svelte";
  import { buy, closeTrade, trade } from "./state.svelte";

  const goods = TRADE_GOODS.filter(g => ITEMS[g.id]);
</script>

<div class="modal" class:on={trade.open} id="tradeModal" aria-hidden={trade.open ? "false" : "true"}>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="modal-bg" id="tradeBg" onclick={closeTrade}></div>
  <div class="modal-card trade-card" role="dialog" aria-modal="true" aria-label="货郎">
    <button class="modal-x" id="tradeClose" aria-label="关闭" onclick={closeTrade}>×</button>
    <h3 class="pm-name">货郎</h3>
    <p class="trade-money" id="tradeMoney">钱 {game.money.qian} · 帛 {game.money.bo} · 人情 {game.money.renqing}</p>
    <div class="trade-list" id="tradeList">
      {#each goods as g (g.id)}
        <div class="trade-row">
          <div class="trade-name"><span>{ITEMS[g.id].name}</span><small>{ITEMS[g.id].desc}</small></div>
          <button class="btn mini" onclick={() => buy(g.id, g.price)}>{g.price} 钱</button>
        </div>
      {/each}
    </div>
    <p class="sheet-note">只收钱。讲价是以后的事。</p>
  </div>
</div>
