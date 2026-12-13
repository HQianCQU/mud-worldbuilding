<script lang="ts">
  import { MAP_NODES, MAP_ROUTES, type MapNode, nodeById, road } from "../../data/map";
  import { risk } from "../../journal";
  import { game } from "../../state.svelte";
  import { inkVar } from "../../state.svelte";
  import { getJourney, travelSummary } from "../../travel";
  import { available, bar, pickChoice } from "../choices/state.svelte";
  import { status } from "../status/state.svelte";
  import { closeBook } from "./state.svelte";

  const trip = $derived.by(() => {
    inkVar("place");
    return getJourney();
  });
  const edges = MAP_ROUTES.map(r => ({ a: nodeById(r.a) as MapNode, b: nodeById(r.b) as MapNode }));

  /** 点中的城；null 时信息栏显示提示语。 */
  let selected = $state<string | null>(null);

  // 当前城池存在剧本的 place 变量里，随新局重置、随存档保存
  const place = $derived(String(inkVar("place") || "怀朔"));
  const placeId = $derived(MAP_NODES.find(n => n.name === place)?.id ?? "");
  const node = $derived(selected ? nodeById(selected) : undefined);
  const route = $derived(selected ? road(placeId, selected) : undefined);
  // 当前该办的事：优先用未完成的承诺，其次用场景名。
  const objective = $derived(
    game.journal.matters.find(m => !m.outcome)?.topic
      ?? game.scene
      ?? "手头的事",
  );
  function action() {
    if (!game.story || game.ended || !inkVar("road_open") || bar.mode !== "choices" || !route || !node) { return; }
    return available().find(c => c.id === "road_" + node?.id);
  }
  const canGo = $derived(!!action());
  function go(): void {
    const choice = action();
    if (!choice) { return; }
    closeBook();
    pickChoice(choice.id, choice.text);
  }
</script>

<div class="map-box">
  <svg viewBox="0 0 100 60">
    {#each edges as e (e.a.id + e.b.id)}
      <line x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} class="map-edge" />
    {/each}
    {#each MAP_NODES as n (n.id)}
      <g
        role="button"
        tabindex="0"
        aria-label={n.id === "camp" ? "安置点" : n.name}
        onkeydown={e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selected = n.id;
          }
        }}
        class={"map-node" + (n.id === placeId ? " current" : "") + (selected === n.id ? " selected" : "")}
        data-node={n.id}
        onclick={() => (selected = n.id)}
      >
        <circle cx={n.x} cy={n.y} r="2.6" />
        <text x={n.x} y={n.y - 4}>{n.id === "camp" && !game.settledEvents.includes("relief") ? "安置点" : n.name}</text>
      </g>
    {/each}
  </svg>
</div>
<p class="map-hint">当前：{place} · {status.day}</p>
{#if trip?.phase === "blocked"}<p>{travelSummary(trip)} · {trip.pause}</p>{/if}
<div class="map-info" id="mapInfo">
  {#if node}
    <h4>{node.id === "camp" && !game.settledEvents.includes("relief") ? "河北安置点" : node.name}</h4>
    <p>{node.id === "camp" && !game.settledEvents.includes("relief") ? "河畔空地。" : node.desc}</p>
    {#if node.id === placeId}<p class="map-now">你在这里。</p>{/if}
    {#if route}
      <p class="map-now">从{place}去，约 {route.days} 日。{risk(game.journal, route.days)}</p>
      {#if !canGo}
        {#if game.ended}
          <p class="map-goal">这一段路已经走完。</p>
        {:else}
          <p class="map-goal">还有事要办：{objective}</p>
          <p class="map-now">办完再动身。</p>
        {/if}
      {/if}
    {:else}
      <p class="map-now">没有直路。</p>
    {/if}
    {#if canGo}<button class="btn primary" id="mapGo" onclick={go}>前往</button>{/if}
  {:else}
    <p>点一座城，看能不能去。</p>
  {/if}
</div>
