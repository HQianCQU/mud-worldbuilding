<script lang="ts">
  import { MAP_NODES, MAP_ROUTES, type MapNode, nodeById, road, siteName } from "../../data/map";
  import { risk } from "../../journal";
  import { game } from "../../state.svelte";
  import { inkVar, setInkVar } from "../../state.svelte";
  import {
    advanceTravel,
    beginTravel,
    finishJourney,
    getCurrentSite,
    getDay,
    getJourney,
    travelSummary,
  } from "../../travel";
  import { bar, showChoices } from "../choices/state.svelte";
  import { pushParagraph } from "../log/state.svelte";
  import { setPlace, toast } from "../page.svelte";
  import { autoSave } from "../session";
  import { renderStatus, status } from "../status/state.svelte";
  import { book } from "./state.svelte";

  const edges = MAP_ROUTES.map(r => ({ a: nodeById(r.a) as MapNode, b: nodeById(r.b) as MapNode }));

  /** 点中的城；null 时信息栏显示提示语。 */
  let selected = $state<string | null>(null);

  const placeId = $derived(getCurrentSite());
  const place = $derived(siteName(placeId));
  const node = $derived(selected ? nodeById(selected) : undefined);
  const route = $derived(selected ? road(placeId, selected) : undefined);
  const journey = $derived(getJourney());
  const canGo = $derived(!game.ended && !!selected && selected !== placeId && !!route && !journey);

  function go(): void {
    const to = node;
    if (!to) { return; }
    const started = beginTravel(to.id);
    if (!started) { return; }
    const r = started.route;
    advanceTravel(r.days);
    finishJourney();
    setInkVar("day", getDay());
    setInkVar("place", to.name);
    setPlace(to.name);
    pushParagraph(`你从${siteName(started.journey.from)}上路。走了 ${r.days} 日，到了${to.name}。`);
    toast(`到了${to.name}`);
    selected = null;
    book.renderKey++;
    renderStatus();
    if (bar.mode === "choices") { showChoices(); }
    autoSave();
  }
</script>

<div class="map-box">
  <svg viewBox="0 0 100 60">
    {#each edges as e (e.a.id + e.b.id)}
      <line x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} class="map-edge" />
    {/each}
    {#each MAP_NODES as n (n.id)}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <g class={n.id === placeId ? "map-node current" : "map-node"} data-node={n.id} onclick={() => (selected = n.id)}>
        <circle cx={n.x} cy={n.y} r="2.6" />
        <text x={n.x} y={n.y - 4}>{n.name}</text>
      </g>
    {/each}
  </svg>
</div>
<p class="map-hint">当前：{place} · {status.day}{journey ? ` · ${travelSummary(journey)}` : ""}</p>
<div class="map-info" id="mapInfo">
  {#if node}
    <h4>{node.name}</h4>
    <p>{node.desc}</p>
    {#if node.id === placeId}<p class="map-now">你在这里。</p>{/if}
    {#if route}
      <p class="map-now">从{place}去，约 {route.days} 日。{risk(game.journal, route.days)}</p>
      {#if selected === "camp"}<p class="map-now">到邺不算抵营；营地要另行前往。</p>{/if}
    {:else}
      <p class="map-now">没有直路。</p>
    {/if}
    {#if canGo}<button class="btn primary" id="mapGo" onclick={go}>前往</button>{/if}
  {:else}
    <p>点一座城，看能不能去。</p>
  {/if}
</div>
