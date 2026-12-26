<script lang="ts">
  import { career, education } from './career';
  import { t, type Lang } from './i18n';
  let { lang }: { lang: Lang } = $props();
</script>

<ol class="career">
  {#each career as c (c.company.ko)}
    <li>
      <div class="career-head">
        <strong>{c.company[lang]}</strong>
        <span class="muted">{c.start} – {c.end ?? t(lang, 'career.present')}</span>
      </div>
      <div class="muted">{c.team[lang].join(' → ')}</div>
      <p class="career-summary">{c.summary[lang]}</p>
      <ul>
        {#each c.highlights[lang] as h}<li>{h}</li>{/each}
      </ul>
      <div class="tags">
        {#each c.stack as s}<span class="chip">{s}</span>{/each}
      </div>
    </li>
  {/each}
</ol>

<h2>{t(lang, 'career.education')}</h2>
<ul class="plain">
  {#each education as e (e.school.ko)}
    <li><strong>{e.school[lang]}</strong> · {e.major[lang]} · {t(lang, 'resume.degree')} <span class="muted">{e.start} – {e.end}</span></li>
  {/each}
</ul>
