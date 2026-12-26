<script lang="ts">
  import CareerHistory from '$lib/CareerHistory.svelte';
  import { t, type Lang } from '$lib/i18n';
  let { data } = $props();
  const lang = $derived(data.lang as Lang);
</script>

<svelte:head><title>{t(lang, 'about.name')} · {t(lang, 'resume.title')}</title></svelte:head>

<article class="prose resume">
  <div class="heading">
    <div>
      <p class="eyebrow">DevOps / Platform Engineer</p>
      <h1>{t(lang, 'about.name')}</h1>
      <a href="https://github.com/jinrudals">github.com/jinrudals</a>
    </div>
    <button class="btn" onclick={() => window.print()}>{t(lang, 'resume.print')}</button>
  </div>
  <p>{t(lang, 'resume.body')}</p>

  <h2>{t(lang, 'resume.skills')}</h2>
  <dl>
    <dt>Cloud &amp; CI/CD</dt><dd>AWS, Terraform, Kubernetes, Helm, Jenkins, GitHub Actions</dd>
    <dt>Backend</dt><dd>Python, Django, FastAPI, PostgreSQL, Redis, Kafka</dd>
    <dt>Infrastructure</dt><dd>Slurm, BeeGFS, CephFS, Ansible, Prometheus, Grafana</dd>
  </dl>

  <h2>{t(lang, 'career.title')}</h2>
  <CareerHistory {lang} />
</article>

<style>
  .heading { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; }
  h1 { margin: .2rem 0; }
  button { background: var(--surface); cursor: pointer; }
  button:hover { border-color: var(--accent); }
  dl { display: grid; grid-template-columns: auto 1fr; gap: .4rem 1.5rem; }
  dt { font-weight: 600; }
  dd { margin: 0; }
  @media screen and (max-width: 640px) {
    dl { display: block; }
    dd { margin-bottom: .75rem; }
  }
  @media print {
    :global(body:has(.resume)) { background: white; }
    :global(body:has(.resume) .site-header), :global(body:has(.resume) .site-footer), button { display: none; }
    :global(.page:has(.resume)) { padding: 0; }
    article { --ink: black; --muted: #444; --accent: #333; color: black; font-size: 10pt; line-height: 1.45; }
    article :global(.career > li) { break-inside: avoid; }
    article :global(h2) { break-after: avoid; }
    article :global(.tags) { display: none; }
  }
</style>
