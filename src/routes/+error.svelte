<script>
  import { page } from "$app/stores";
  import { Mascot } from "$lib/components/mascot";
  import PageLayout from "$lib/components/layout/PageLayout.svelte";
  import { theme } from "$lib";
</script>

<svelte:head>
  <title>{$page.status === 404 ? "Nothing tagged here" : "Stamp slipped"} — metasplash</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<PageLayout appName="metasplash">
  <div class="flex w-full flex-col items-center gap-5 text-center">
    <div class="mascot-slot h-40 w-40 sm:h-44 sm:w-44" aria-hidden="true">
      <Mascot
        character="documentghost"
        eyes="steady"
        accessory="none"
        theme={$theme}
        ariaLabel="metasplash mascot"
      />
    </div>

    <h1 class="text-2xl font-extrabold" style="color: var(--ds-ink, #1e1714);">
      {$page.status === 404 ? "Nothing tagged here." : "Stamp slipped for a beat."}
    </h1>
    <p class="max-w-xs text-sm font-medium" style="color: #4f4540;">
      {$page.status === 404
        ? "That path never made it into the folio. The tagging desk is one tap back."
        : ($page.error?.message ?? "metasplash hit a brief snag. Fresh stamp ready.")}
    </p>

    <a
      href="/"
      class="mt-2 inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#1e1714] px-6 py-2.5 text-sm font-bold text-[#fffef7] shadow-sm transition hover:scale-105"
      style="background: #047857;"
    >
      Back to metasplash
    </a>
  </div>
</PageLayout>
