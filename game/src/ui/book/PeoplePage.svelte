<script lang="ts">
  import { WEAPONS } from "../../combat";
  import { ITEMS } from "../../data/items";
  import { SKILLS } from "../../data/skills";
  import { consume, equip } from "../../inventory";
  import { game, inkVar, num } from "../../state.svelte";
  import { qual } from "../format";
  import { toast } from "../page.svelte";
  import { announceDelta, renderStatus } from "../status/state.svelte";

  // 人物页（原来的人物志弹层并入这里）。用药、换装后状态一变，这页自动刷新。

  const TRAITS: [string, string][] = [
    ["huiyin", "恻隐"],
    ["caiji", "猜忌"],
    ["danqi", "胆气"],
    ["shigu", "世故"],
    ["xin", "信"],
    ["yi", "疑"],
    ["zhinan", "执念"],
  ];

  const yinji = $derived(String(inkVar("yinji") ?? "未定"));
  const weaponName = $derived(WEAPONS[game.equipped.weapon]?.name ?? "刀");
  const skillNames = $derived(game.skills.map(id => SKILLS[id]?.name).filter(Boolean).join(" · "));
  const gear = $derived(game.inventory.filter(inv => ITEMS[inv.id]?.slot));
  const items = $derived(game.inventory.filter(inv => ITEMS[inv.id]));

  function worn(id: string): boolean {
    const def = ITEMS[id];
    switch (def.slot) {
      case "weapon":
        return game.equipped.weapon === def.weapon;
      case "armor":
        return game.equipped.armor === def.armorName;
      case "trinket":
        return game.equipped.trinket === def.id;
      case "charm":
        return game.equipped.charm === def.id;
      default:
        return false;
    }
  }

  const trinketName = $derived(ITEMS[game.equipped.trinket]?.name ?? "无");
  const charmName = $derived(ITEMS[game.equipped.charm]?.name ?? "无");

  function equipItem(id: string): void {
    const def = equip(id);
    if (!def) { return; }
    toast(`换上了${def.name}`);
  }

  function useItem(id: string): void {
    const def = consume(id);
    if (!def) { return; }
    renderStatus();
    announceDelta();
    toast(`用了${def.name}`);
  }
</script>

<div class="sheet-sec">
  <div class="sheet-h">出身</div>
  <p>{yinji} · {weaponName} · {game.equipped.armor} · {num("pin") || 2} 品</p>
  <p class="sheet-note">兵刃 {weaponName} · 护具 {game.equipped.armor} · 饰物 {trinketName} · 随身 {charmName}</p>
</div>
<div class="sheet-sec">
  <div class="sheet-h">装备</div>
  {#each gear as inv (inv.id)}
    <div class="inv-row">
      <span>{ITEMS[inv.id].name}{worn(inv.id) ? "（已装备）" : ""}</span>{#if !worn(inv.id)}<button
          class="mini"
          data-equip={inv.id}
          onclick={() => equipItem(inv.id)}
        >
          换
        </button>{/if}
    </div>
  {:else}
    <p>没有可换的。</p>
  {/each}
</div>
<div class="sheet-sec">
  <div class="sheet-h">会的东西</div>
  <p>{skillNames || "还没有学什么。"}</p>
</div>
<div class="sheet-sec">
  <div class="sheet-h">行囊 · 钱 {game.money.qian} · 帛 {game.money.bo} · 人情 {game.money.renqing}</div>
  {#each items as inv (inv.id)}
    <div class="inv-row">
      <span>{ITEMS[inv.id].name} ×{inv.count}</span>{#if ITEMS[inv.id].effect}<button
          class="mini"
          data-use={inv.id}
          onclick={() => useItem(inv.id)}
        >
          用
        </button>{/if}
    </div>
  {:else}
    <p>空着。</p>
  {/each}
</div>
<div class="sheet-sec">
  <div class="sheet-h">性情</div>
  {#each TRAITS as [key, label] (key)}
    <div class="inv-row"><span>{label}</span><b>{qual(Number(inkVar(key)) || 0)}</b></div>
  {/each}
</div>
<div class="sheet-sec">
  <div class="sheet-h">记得的事</div>
  <p>{inkVar("echo_iron") ? "墙根下那三根铁柱。" : "还没有什么非记住不可的事。"}</p>
  {#if inkVar("echo_old")}<p>老卒数到七，没停。</p>{/if}
</div>
