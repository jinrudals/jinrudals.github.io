<script lang="ts">
  import CareerHistory from '$lib/CareerHistory.svelte';
  import { t, type Lang } from '$lib/i18n';
  let { data } = $props();
  const lang = $derived(data.lang as Lang);
</script>

<svelte:head><title>{t(lang, 'career.title')} · jinrudals</title></svelte:head>
<div class="prose">
  <h1>{t(lang, 'career.title')}</h1>

  <CareerHistory {lang} />
</div>
