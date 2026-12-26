<script lang="ts">
  import Resume from '$lib/Resume.svelte';
  let { data } = $props();
</script>

<Resume lang={data.lang} active="introduction" />
