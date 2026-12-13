<script lang="ts">
  import Book from "./book/Book.svelte";
  import { closeBook, openBook } from "./book/state.svelte";
  import ChoiceBar from "./choices/ChoiceBar.svelte";
  import CombatHud from "./combat/CombatHud.svelte";
  import StoryLog from "./log/StoryLog.svelte";
  import AchievementsModal from "./modals/AchievementsModal.svelte";
  import { closeAchievements, closeTerm, closeTrade, trade } from "./modals/state.svelte";
  import TermModal from "./modals/TermModal.svelte";
  import TradeModal from "./modals/TradeModal.svelte";
  import Cover from "./opening/Cover.svelte";
  import Setup from "./opening/Setup.svelte";
  import { dismissToast, page } from "./page.svelte";
  import SlotsModal from "./save/SlotsModal.svelte";
  import { closeSlots, openSlots } from "./save/state.svelte";
  import StatusStrip from "./status/StatusStrip.svelte";

  // 整个页面。顺序就是叠放顺序：封面、开局准备、正文这一屏，最后是盖在上面的弹层与册

  /** Esc：货郎开着就只关货郎（关了会回到剧情）；否则把其余弹层和册都收起。 */
  function onKeydown(e: KeyboardEvent): void {
    if (e.key !== "Escape") { return; }
    if (trade.open) {
      closeTrade();
      return;
    }
    closeTerm();
    closeAchievements();
    closeBook();
    closeSlots();
  }
</script>

<svelte:window onkeydown={onKeydown} />

<Cover />
<Setup />

<header class="top">
  <div class="era"><b id="year">523</b><span id="season">正光四年 · 冬</span></div>
  <div class="loc" id="place">{page.place}</div>
  <div class="sp"></div>
  <button class="ibtn" id="btnBook" onclick={() => openBook("map")}>册</button>
  <button class="ibtn" id="btnSave" onclick={() => openSlots("save")}>存</button>
  <button class="ibtn" id="btnLoad" onclick={() => openSlots("load")}>读</button>
</header>

<StoryLog />
<ChoiceBar />
<StatusStrip />
<CombatHud />
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="toast" class:show={page.toastOn} id="toast" onclick={dismissToast}>{page.toast}</div>

<TermModal />
<AchievementsModal />
<TradeModal />
<Book />
<SlotsModal />
