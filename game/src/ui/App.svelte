<script lang="ts">
  import { inkVar } from "../state.svelte";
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

  // 顶栏年代由剧本的 era 变量驱动，章节推进时自动换年号。
  const era = $derived(String(inkVar("era") ?? "523 · 正光四年 · 冬"));
  const eraYear = $derived(era.split("·")[0]?.trim() || "523");
  const eraSeason = $derived(era.split("·").slice(1).map(x => x.trim()).join(" · "));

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
  <div class="era"><b id="year">{eraYear}</b><span id="season">{eraSeason}</span></div>
  <div class="loc" id="place">{page.place}</div>
  <div class="sp"></div>
  <button class="ibtn" id="btnTravel" aria-label="舆图与赶路" onclick={() => openBook("map")}>舆图</button>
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
