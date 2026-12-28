<script lang="ts">
  import EntryList from '$lib/EntryList.svelte';
  import type { Entry } from '$lib/content';
  import { t, type Lang } from '$lib/i18n';
  let { groups, lang }: { groups: { series: string; items: Entry[] }[]; lang: Lang } = $props();

  // consecutive entries sharing a part render under one sub-heading

  const bySection = (items: Entry[]) =>
    items.reduce<{ part?: string; items: Entry[] }[]>((acc, e) => {
      const last = acc.at(-1);
      if (last && last.part === e.part) last.items.push(e);
      else acc.push({ part: e.part, items: [e] });
      return acc;
    }, []);
</script>

{#each groups as g (g.series)}
  {@const countKey = g.items.length === 1 ? 'series.count.one' : 'series.count.other'}
  {@const singlePart = g.items.every((e) => e.part === g.items[0]?.part) ? g.items[0]?.part : undefined}
  <details class="series-group">
    <summary>
      <span class="series-title" role="heading" aria-level="2">{t(lang, `series.${g.series}`)}</span>
      {#if singlePart}<span class="series-part">{t(lang, `section.${singlePart}`)}</span>{/if}
      <span class="series-count muted">{t(lang, countKey).replace('{n}', String(g.items.length))}</span>
    </summary>
    {#each bySection(g.items) as s (s.part)}
      {#if s.part}
        {@const sectionCountKey = s.items.length === 1 ? 'series.count.one' : 'series.count.other'}
        <details class="series-section">
          <summary>
            <span class="section-title" role="heading" aria-level="3">{t(lang, `section.${s.part}`)}</span>
            <span class="series-count muted">{t(lang, sectionCountKey).replace('{n}', String(s.items.length))}</span>
          </summary>
          <EntryList entries={s.items} {lang} row />
        </details>
      {:else}
        <EntryList entries={s.items} {lang} row />
      {/if}
    {/each}
  </details>
{/each}
