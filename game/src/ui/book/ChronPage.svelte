<script lang="ts">
  import { segments } from "../../data/glossary";
  import { backgrounds, overdue, selectJournal, tabs, toggle } from "../../journal";
  import { game, inkVar } from "../../state.svelte";
  import { formatDay } from "../../time";
  import { openTerm } from "../modals/state.svelte";
  import { autoSave } from "../session";
  let tab = $state<typeof tabs[number]>("全部");
  let search = $state("");
  const j = $derived(game.journal);
  const rows = $derived(selectJournal(j, tab));
  const terms = $derived([
    ...new Set(segments.filter(s => j.segments.includes(s.id) && s.term.includes(search.trim())).map(s => s.term)),
  ]);
  function change(list: string[], id: string) {
    toggle(list, id);
    autoSave();
  }
</script>
<section class="journal">
  <details>
    <summary>前情提要 · {inkVar("place")} · {game.scene}</summary>
    <p>{formatDay()} · 气血 {inkVar("hp")} · 钱 {game.money.qian}</p>
    {#each selectJournal(j).slice(0, 3) as row (row.topic)}<p>{row.last.claim}</p>{/each}
    <p>关注 · {j.followed.filter(id => !j.hidden.includes(id)).join("、") || "暂无"}</p>
    {#each j.matters as m (m.topic)}
      <p>
        承诺 · {m.topic} · {m.person} · {m.place} · {
          m.due !== undefined ? formatDay(m.due) + "晨前" + m.criterion : "无定期"
        } · {m.outcome ?? (overdue(m) ? "已过约期" : "待办")}
      </p>
    {/each}
    {#if inkVar("echo_old")}<p>老卒数到七之后，墙里还有什么？</p>{/if}
  </details>
  <details>
    <summary>势力与史注</summary>
    {#each j.knowledge.filter(k => backgrounds[k]) as k (k)}<p>{backgrounds[k]}</p>{/each}
    {#if j.knowledge.includes("receipt") && j.knowledge.includes("taixuesheng")}<p>
        回执上有仓曹的印，车夫的说法多了一重凭据。
      </p>{/if}
    <input aria-label="检索已遇史注" placeholder="检索已遇史注" bind:value={search} />
    {#each terms as name (name)}<button class="mini" onclick={() => openTerm(name)}>{name}</button>{/each}
  </details>
  <nav>
    {#each tabs as t (t)}<button class="mini" aria-pressed={tab === t} onclick={() => tab = t}>{t}</button>{/each}
  </nav>
  {#each rows as row (row.topic)}
    {@const m = row.matter}
    <details>
      <summary>
        {formatDay(row.last.learned)} · {row.topic} {row.following ? "★" : ""} {
          m?.outcome ?? (m && overdue(m) ? "已过约期" : "")
        }
      </summary>
      <p>初闻于{formatDay(row.first)} · 最近于{formatDay(row.last.learned)}</p>
      {#if m}<p>
          {m.person} · {m.place} · {m.due === undefined ? "无定期" : formatDay(m.due) + "晨前" + m.criterion}
        </p>{/if}
      {#each row.events as e (e.occurrenceId)}
        <article>
          <small>{e.source} · {e.person} · {e.place} · 事发{e.happened === undefined ? "日不详" : formatDay(e.happened)}
            {e.availableDay === undefined ? "" : " · 可查" + formatDay(e.availableDay)} · 获知{
              formatDay(e.learned)
            }</small>
          <p>{e.claim} {e.direction ?? ""}</p>
          {#each e.links ?? [] as ref (ref.target)}
            {@const target = j.events.find(x => x.occurrenceId === ref.target)}
            {#if target}<p>{ref.kind} · {target.person}「{target.claim}」</p>{/if}
          {/each}
          {#if m?.basis === e.occurrenceId}<small>结局依据 · {m.outcome}</small>{/if}
        </article>
      {/each}
      <button class="mini" onclick={() => change(j.followed, row.topic)}>{row.following ? "取关" : "关注"}</button>
      <button class="mini" onclick={() => change(j.hidden, row.topic)}>{tab === "已隐藏" ? "恢复" : "隐藏"}</button>
      <label>私人批注 <input
          maxlength="100"
          value={j.notes[row.topic] ?? ""}
          oninput={e => j.notes[row.topic] = e.currentTarget.value}
          onchange={autoSave}
        /></label>
      <button
        class="mini"
        onclick={() => {
          delete j.notes[row.topic];
          autoSave();
        }}
      >
        清除
      </button>
    </details>
  {:else}<p class="book-empty">尚无记录。</p>{/each}
</section>
<style>
  .journal {
    line-height: 1.8;
  }
  details {
    border-bottom: 1px solid var(--line);
    padding: 0.65rem 0;
  }
  summary {
    cursor: pointer;
    color: var(--jin);
  }
  article {
    margin: 0.7em 0;
    padding-left: 1em;
    border-left: 2px solid var(--line);
  }
  small {
    color: var(--paper-dim);
  }
  nav {
    margin: 1em 0;
  }
  button, input {
    margin: 0.3em;
    padding: 0.4em 0.7em;
  }
  input {
    max-width: 90%;
    background: var(--ink);
    border: 1px solid var(--line);
    color: inherit;
  }
  button[aria-pressed="true"] {
    color: var(--ink);
    background: var(--jin);
  }
</style>
