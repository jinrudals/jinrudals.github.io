<script lang="ts">
  import { tick } from 'svelte';
  import { career, education } from './career';
  import { introduction, projects } from './resume';
  import { localePath, t, type Lang } from './i18n';

  const tabs = ['title', 'experience', 'introduction'] as const;
  let { lang, active }: { lang: Lang; active: typeof tabs[number] } = $props();
  let all = $state(false);
  const path = (tab: string) => localePath(lang, tab === 'title' ? '/resume' : '/resume/' + tab);

  async function printDocuments(combined: boolean) {
    all = combined;
    await tick();
    window.print();
  }
</script>

<svelte:window onafterprint={() => all = false} />
<svelte:head><title>{t(lang, 'about.name')} · {t(lang, 'resume.' + active)}</title></svelte:head>

<article class="resume" class:all>
  <div class="profile">
    <img src="/profile.png" width="100" height="100" alt="" />
    <div>
      <p class="eyebrow">DevOps / Platform Engineer</p>
      <h1>{t(lang, 'about.name')}</h1>
      <a href="https://github.com/jinrudals">github.com/jinrudals ↗</a>
    </div>
    <div class="actions">
      <button onclick={() => printDocuments(false)}>{t(lang, 'resume.print')}</button>
      <button onclick={() => printDocuments(true)}>{t(lang, 'resume.all')}</button>
    </div>
  </div>

  <nav aria-label={t(lang, 'resume.title')}>
    {#each tabs as tab}
      <a href={path(tab)} aria-current={active === tab ? 'page' : undefined}>{t(lang, 'resume.' + tab)}</a>
    {/each}
  </nav>

  {#each tabs as tab}
    <section class:current={tab === active}>
      <h2>{t(lang, 'resume.' + tab)}</h2>
      {#if tab === 'title'}
        <p class="lead">{t(lang, 'resume.body')}</p>
        <h3>{t(lang, 'career.title')}</h3>
        <ol class="career">
          {#each career as job}
            <li>
              {@render company(job)}
              <p>{job.summary[lang]}</p>
            </li>
          {/each}
        </ol>
        <div class="more">
          <a href={path('experience')}>{t(lang, 'resume.more')}</a>
          <a href={localePath(lang, '/career')}>{t(lang, 'home.cta.career')}</a>
        </div>
        <h3>{t(lang, 'resume.skills')}</h3>
        <dl>
          <dt>Cloud &amp; CI/CD</dt><dd>AWS, Terraform, Kubernetes, Helm, Jenkins, GitHub Actions</dd>
          <dt>Backend</dt><dd>Python, Django, FastAPI, PostgreSQL, Redis, Kafka</dd>
          <dt>Infrastructure</dt><dd>Slurm, BeeGFS, CephFS, Ansible, Prometheus, Grafana</dd>
        </dl>
        <h3>{t(lang, 'resume.source')}</h3>
        <p>{lang === 'ko' ? '사내 공유 라이브러리를 공식 Jenkins 플러그인으로 발전시키고 Jinja2 확장 기능을 GitHub에 공개했습니다.' : 'I developed an internal shared library into an official Jenkins plugin and published a Jinja2 extension on GitHub.'}</p>
        <h3>{t(lang, 'career.education')}</h3>
        {#each education as e}
          <div class="row"><strong>{e.school[lang]}</strong><span>{e.start} – {e.end}</span></div>
          <p>{e.major[lang]} · {t(lang, 'resume.degree')}</p>
        {/each}
      {:else if tab === 'experience'}
        {#each career as job}
          <div class="job">
            {@render company(job)}
            {#each projects[job.start] ?? [] as project}
              <div class="project">
                <div class="row"><h3>{project.title[lang]}</h3><span>{project.period ?? ''}</span></div>
                <p>{project.body[lang]}</p>
                {#if project.flow}
                  <figure>
                    <figcaption>{t(lang, project.flow.caption)}</figcaption>
                    <ol>
                      {#each project.flow.steps as step}<li>{step}</li>{/each}
                    </ol>
                  </figure>
                {/if}
              </div>
            {:else}
              <p>{job.highlights[lang][0]}</p>
            {/each}
            <div class="tags">{#each job.stack as tool}<span class="chip">{tool}</span>{/each}</div>
          </div>
        {/each}
      {:else}
        {#each introduction[lang] as paragraph, index}
          <div class="essay">
            <h3><span>0{index + 1}</span>{paragraph.title}</h3>
            <p>{paragraph.body}</p>
          </div>
        {/each}
      {/if}
    </section>
  {/each}
</article>

{#snippet company(job: typeof career[number])}
  <div class="row">
    <strong>{job.company[lang]}</strong>
    <span>{job.start} – {job.end ?? t(lang, 'career.present')}</span>
  </div>
  <div class="muted">{job.team[lang].join(' → ')}</div>
{/snippet}

<style>
  .resume { max-width: 780px; margin: 1.5rem auto; word-break: keep-all; overflow-wrap: anywhere; }
  .profile, nav, .actions, .row, figure ol { display: flex; align-items: center; flex-wrap: wrap; }
  .profile { gap: 1.3rem; }
  img { border-radius: 22%; border: 1px solid var(--line); }
  h1, p, h3 { margin: 0; }
  h1 { margin: .25rem 0; }
  .profile a, .muted, .row span { font-size: .9em; color: var(--muted); }
  .actions { margin-left: auto; gap: .5rem; }
  button { background: var(--surface); color: var(--ink); border: 1px solid var(--line); border-radius: .65rem; padding: .7rem .9rem; font: inherit; font-size: .85rem; cursor: pointer; }
  button:first-child { background: var(--ink); color: var(--bg); }
  button:hover { box-shadow: 0 0 0 2px var(--accent); }
  nav { gap: 1.8rem; border-bottom: 1px solid var(--line); margin: 2rem 0 1.7rem; }
  nav a { padding: .7rem 0; text-decoration: none; color: var(--muted); font-weight: 600; border-bottom: 3px solid transparent; }
  nav a[aria-current], nav a:hover { color: var(--accent); border-color: currentColor; }
  section, h2 { display: none; }
  .current { display: block; }
  .lead, .essay p { font-size: 1.08em; line-height: 1.95; }
  h3 { font-size: 1.18em; margin: 1.8em 0 .5em; }
  .row { justify-content: space-between; gap: 0 1rem; }
  .row strong { font-size: 1.12em; }
  .row span { font-variant-numeric: tabular-nums; }
  .career { margin-bottom: 0; }
  .more { display: flex; flex-wrap: wrap; gap: 1rem; }
  .career p, .job p { margin-top: .35em; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: .35em 1.5em; margin: 0; }
  dt { font-weight: 600; }
  dd { margin: 0; }
  .job + .job { border-top: 1px solid var(--line); margin-top: 2em; padding-top: 2em; }
  .job .tags { margin-top: 1em; }
  .project { margin-top: 1.4em; }
  .project h3 { font-size: 1.04em; margin: 0; color: var(--accent); }
  figure { margin: 1em 0; background: var(--accent-soft); border-radius: 12px; padding: .9em 1.2em; }
  figcaption { font-size: .85em; color: var(--accent); }
  figure ol { padding: 0; margin: .3em 0 0; list-style: none; gap: .3em; font-weight: 600; font-size: .94em; }
  figure li + li::before { content: '→'; color: var(--accent); margin: 0 .6em 0 .3em; }
  .essay h3 { display: flex; gap: .7em; }
  .essay span { color: var(--accent); font-variant-numeric: tabular-nums; }
  @media screen and (max-width: 700px) {
    .resume { margin-top: .4rem; }
    .profile { gap: .85rem; }
    .eyebrow { font-size: .8rem; }
    img { width: 74px; height: 74px; }
    .actions { margin: 0; }
    nav { gap: 1rem; font-size: .92rem; margin-top: 1rem; }
    dl { display: block; }
    dd { margin-bottom: .7rem; }
    figure ol { align-items: flex-start; flex-direction: column; }
    figure li + li::before { content: '↓'; }
  }
  @media print {
    :global(html:has(.resume)), :global(body:has(.resume)) { background: white; }
    :global(body:has(.resume) .site-header), :global(body:has(.resume) .site-footer), .actions, nav, .more { display: none; }
    :global(.page:has(.resume)) { padding: 0; }
    .resume { --ink: black; --muted: #444; --accent: #353278; --line: #ccc; --accent-soft: white; color: black; font-size: 10pt; line-height: 1.4; margin: 0; }
    .all section, h2 { display: block; }
    .all section + section { break-before: page; }
    h2 { font-size: 1.3em; margin: .9em 0; border-bottom: 1px solid var(--line); }
    h3 { margin-top: 1em; }
    img { width: 68px; height: 68px; }
    h1 { font-size: 1.6em; }
    .lead, .essay p { font-size: 1em; line-height: 1.6; }
    .career { margin-top: 0; }
    .career > li { padding: .25em 0 .5em 1.3em; }
    .career > li::before { top: .55em; }
    .career p { margin: 0; }
    .project, .essay, .career li, .job { break-inside: avoid; }
    .job + .job { padding-top: 1em; margin-top: 1em; }
    figure { padding: 0; }
  }
</style>
