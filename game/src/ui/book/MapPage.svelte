<script lang="ts">
  import { MAP_NODES, MAP_ROUTES, type MapNode, nodeById, routeBetween } from "../../data/map";
  import { risk } from "../../journal";
  import { game } from "../../state.svelte";
  import { inkVar, num, setInkVar } from "../../state.svelte";
  import { advanceDays, getDay } from "../../time";
  import { bar, showChoices } from "../choices/state.svelte";
  import { pushParagraph } from "../log/state.svelte";
  import { setPlace, toast } from "../page.svelte";
  import { autoSave } from "../session";
  import { dayLabel, renderStatus } from "../status/state.svelte";

  const edges = MAP_ROUTES.map(r => ({ a: nodeById(r.a) as MapNode, b: nodeById(r.b) as MapNode }));

  /** 点中的城；null 时信息栏显示提示语。 */
  let selected = $state<string | null>(null);

  // 当前城池存在剧本的 place 变量里，随新局重置、随存档保存
  const place = $derived(String(inkVar("place") || "怀朔"));
  const placeId = $derived(MAP_NODES.find(n => n.name === place)?.id ?? "huaishuo");
  const node = $derived(selected ? nodeById(selected) : undefined);
  const route = $derived(selected ? routeBetween(placeId, selected) : undefined);
  const canGo = $derived(!game.ended && !!selected && selected !== placeId && !!route);

  function go(): void {
    // 先记下出发时的值：改了 place 之后，place / route 这些派生值会立刻按新位置重算
    const to = node;
    const r = route;
    const before = place;
    if (!to || !r) { return; }
    advanceDays(r.days);
    setInkVar("day", getDay());
    setInkVar("place", to.name);
    setPlace(to.name);
    pushParagraph(`你从${before}上路。走了 ${r.days} 日，到了${to.name}。`);
    toast(`到了${to.name}`);
    selected = null;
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
<p class="map-hint">当前：{place} · {dayLabel()}</p>
<div class="map-info" id="mapInfo">
  {#if node}
    <h4>{node.name}</h4>
    <p>{node.desc}</p>
    {#if node.id === placeId}<p class="map-now">你在这里。</p>{/if}
    {#if route}
      <p class="map-now">从{place}去，约 {route.days} 日。{risk(game.journal, route.days)}</p>
    {:else}
      <p class="map-now">没有直路。</p>
    {/if}
    {#if canGo}<button class="btn primary" id="mapGo" onclick={go}>前往</button>{/if}
  {:else}
    <p>点一座城，看能不能去。</p>
  {/if}
</div>
